// =========================================================
// BENI PC-ÉPÍTŐ KALANDJA — FŐ JÁTÉKMOTOR
// =========================================================

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const VIEW_W = 640;
  const VIEW_H = 448;
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;

  const TILE = MAP_DATA.TILE_SIZE || 32;

  const images = {};
  const imageReady = {};

  function loadSprite(filename) {
    if (!filename || images[filename]) return;
    const img = new Image();
    img.onload = () => { imageReady[filename] = true; };
    img.onerror = () => { imageReady[filename] = false; };
    img.src = "sprites/" + filename;
    images[filename] = img;
  }

  function preloadAllSprites() {
    const list = [
      "map_szoba.png", "map_kint.png",
      "ow_beni_le.png", "ow_beni_fel.png", "ow_beni_bal.png", "ow_beni_jobb.png",
      "cs_title.png", "cs_epites.png", "cs_robbanas.png", "cs_pendrive.png"
    ];
    Object.values(GAME_TEXT.FRIENDS).forEach(f => {
      list.push(f.sprite);
      if (f.extraSprite) list.push(f.extraSprite);
    });
    Object.values(GAME_TEXT.BOSSES).forEach(b => {
      list.push(b.owSprite, b.battleSprite, b.itemSprite);
      if (b.owDefeatedSprite) list.push(b.owDefeatedSprite);
      if (b.battleDefeatedSprite) list.push(b.battleDefeatedSprite);
    });
    list.forEach(loadSprite);
  }
  preloadAllSprites();

  function hasImg(name) {
    return !!(name && imageReady[name] && images[name] && images[name].naturalWidth > 0);
  }

  const state = {
    mode: "title",
    mapId: "szoba",
    player: {
      x: 3 * TILE,
      y: 3 * TILE,
      dir: "le",
      moving: false,
      stepTimer: 0,
      speed: 2.6
    },
    collectedParts: [],
    defeatedBosses: [],
    team: {},
    dialogueQueue: [],
    dialogueIndex: 0,
    dialogueChars: 0,
    dialogueCallback: null,
    dialogueReturnMode: "overworld",
    phoneContext: "browse",
    phoneCursor: 0,
    pendingBossId: null,
    introPlayed: false,
    remindedAllParts: false,
    battle: null,
    finale: { stage: 0, shake: 0, flash: 0, snow: [] },
    editor: {
      tool: "wall",
      bossId: "bruinsma",
      mouseDown: false,
      mouseButton: 0,
      camX: 0,
      camY: 0
    },
    tick: 0
  };

  const FRIEND_IDS = Object.keys(GAME_TEXT.FRIENDS);

  function initTeam() {
    FRIEND_IDS.forEach(id => {
      const f = GAME_TEXT.FRIENDS[id];
      state.team[id] = {
        id,
        hp: f.maxHp,
        maxHp: f.maxHp,
        specialCd: 0,
        atkBuff: 0,
        shield: false,
        stealth: false
      };
    });
  }
  initTeam();

  function healFullTeam() {
    FRIEND_IDS.forEach(id => {
      state.team[id].hp = state.team[id].maxHp;
      state.team[id].specialCd = 0;
      state.team[id].atkBuff = 0;
      state.team[id].shield = false;
      state.team[id].stealth = false;
    });
  }

  const keys = {};
  window.addEventListener("keydown", (e) => {
    SFX.unlock();
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (k === "m" && !e.repeat) {
      SFX.toggleMute();
      updateTopBar();
      return;
    }
    if (k === "e" && !e.repeat && MAP_DATA.EDITOR_ENABLED) {
      if (state.mode === "overworld") { enterEditor(); return; }
      if (state.mode === "editor") { exitEditor(); return; }
    }
    if (!keys[k]) handleKeyPress(k);
    keys[k] = true;
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  function startDialogue(lines, onFinish = null, returnMode = "overworld") {
    state.dialogueQueue = Array.isArray(lines) ? lines : [lines];
    state.dialogueIndex = 0;
    state.dialogueChars = 0;
    state.dialogueCallback = onFinish;
    state.dialogueReturnMode = returnMode;
    state.mode = "dialogue";
  }

  function advanceDialogue() {
    const line = state.dialogueQueue[state.dialogueIndex] || "";
    if (state.dialogueChars < line.length) {
      state.dialogueChars = line.length;
      return;
    }
    SFX.select();
    state.dialogueIndex++;
    state.dialogueChars = 0;
    if (state.dialogueIndex >= state.dialogueQueue.length) {
      const cb = state.dialogueCallback;
      state.dialogueCallback = null;
      state.mode = state.dialogueReturnMode || "overworld";
      if (cb) cb();
    }
  }

  function openPhone(context = "browse", bossId = null) {
    state.phoneContext = context;
    state.pendingBossId = bossId;
    state.phoneCursor = 0;
    state.mode = "phone";
    SFX.select();
  }

  function selectPhoneContact(idx) {
    const friendId = FRIEND_IDS[idx];
    const member = state.team[friendId];
    if (state.phoneContext === "browse") {
      const f = GAME_TEXT.FRIENDS[friendId];
      startDialogue([
        `${f.name} (${f.role}) — HP: ${member.hp}/${member.maxHp}`,
        `Alap: ${f.basicName} (${f.basicDesc})`,
        `Special: ${f.specialName} (${f.specialDesc})`
      ], null, "overworld");
      return;
    }
    if (member.hp <= 0) { SFX.cancel(); return; }
    if (state.phoneContext === "boss_start") {
      SFX.ring();
      startBattle(state.pendingBossId, friendId);
    } else if (state.phoneContext === "battle_switch") {
      if (state.battle.friendId === friendId) { SFX.cancel(); return; }
      SFX.ring();
      state.battle.friendId = friendId;
      state.mode = "battle";
      const f = GAME_TEXT.FRIENDS[friendId];
      battleMessage([`Beni felhívta ${f.name}-t!`, f.callIn], () => {
        if (state.battle.forceSwitch) {
          state.battle.forceSwitch = false;
          state.battle.phase = "menu";
        } else {
          enemyTurn();
        }
      });
    }
  }

  function startBattle(bossId, friendId) {
    const boss = GAME_TEXT.BOSSES[bossId];
    const friend = GAME_TEXT.FRIENDS[friendId];
    state.mode = "battle";
    SFX.startBGM("battle");

    state.battle = {
      bossId,
      friendId,
      enemyHp: boss.maxHp,
      enemyMaxHp: boss.maxHp,
      enemyAtkMod: 0,
      enemyStunned: 0,
      enemyConfused: 0,
      enemyLastMove: null,
      enemyWhitened: false,
      balintGirlTimer: 0,
      flashEnemy: 0,
      flashPlayer: 0,
      shake: 0,
      phase: "text",
      menuCursor: 0,
      textQueue: [],
      textIdx: 0,
      textChars: 0,
      textCallback: null,
      forceSwitch: false
    };

    const isRecommended = boss.recommendedFriend === friendId;
    const introLines = [`Beni felhívta ${friend.name}-t!`, friend.callIn];
    if (isRecommended) {
      introLines.push(`(TIPP: ${friend.name} SZUPER HATÉKONY ${boss.name} ellen!)`);
    }
    battleMessage(introLines, () => { state.battle.phase = "menu"; });
  }

  function battleMessage(lines, cb = null) {
    const b = state.battle;
    b.phase = "text";
    b.textQueue = Array.isArray(lines) ? lines : [lines];
    b.textIdx = 0;
    b.textChars = 0;
    b.textCallback = cb;
  }

  function advanceBattleText() {
    const b = state.battle;
    const line = b.textQueue[b.textIdx] || "";
    if (b.textChars < line.length) {
      b.textChars = line.length;
      return;
    }
    SFX.select();
    b.textIdx++;
    b.textChars = 0;
    if (b.textIdx >= b.textQueue.length) {
      const cb = b.textCallback;
      b.textCallback = null;
      if (cb) cb();
    }
  }

  function calcDamage(base, isRecommended) {
    const mult = isRecommended ? 1.45 : 1.0;
    const variance = 0.9 + Math.random() * 0.22;
    return Math.max(4, Math.round(base * mult * variance));
  }

  function executePlayerMove(isSpecial) {
    const b = state.battle;
    const fId = b.friendId;
    const fData = GAME_TEXT.FRIENDS[fId];
    const member = state.team[fId];
    const boss = GAME_TEXT.BOSSES[b.bossId];
    const isRec = boss.recommendedFriend === fId;

    if (isSpecial && member.specialCd > 0) {
      SFX.cancel();
      battleMessage([`A Special még töltődik! (${member.specialCd} kör múlva használható)`], () => {
        b.phase = "menu";
      });
      return;
    }

    const lines = [];
    let dmg = 0;
    const bonusAtk = member.atkBuff || 0;
    member.atkBuff = 0;

    if (!isSpecial) {
      if (fId === "alex") {
        const hits = 2 + Math.floor(Math.random() * 3);
        let total = 0;
        for (let i = 0; i < hits; i++) total += calcDamage(8 + bonusAtk * 0.3, isRec);
        dmg = total;
        SFX.superHit();
        lines.push(fData.basicLine);
        lines.push(`${hits}x talált egymás után! (${dmg} sebzés${isRec ? " — SZUPER HATÉKONY!" : ""})`);
      } else if (fId === "gordon") {
        dmg = calcDamage(fData.atk + bonusAtk, isRec);
        b.enemyAtkMod = Math.min(8, b.enemyAtkMod + 3);
        SFX.hit();
        lines.push(fData.basicLine);
        lines.push(`${boss.name} kapott ${dmg} érzelmi sebzést és gyengült a támadása!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
      } else if (fId === "ivan") {
        dmg = calcDamage(fData.atk + 6 + bonusAtk, isRec);
        SFX.superHit();
        b.shake = 12;
        lines.push(fData.basicLine);
        lines.push(`Brutális nehéz csapás: ${dmg} sebzés!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
      } else if (fId === "balint") {
        const roll = Math.random();
        lines.push(fData.basicLine);
        if (roll > 0.6) {
          dmg = calcDamage(34 + bonusAtk, isRec);
          SFX.superHit();
          b.shake = 14;
          lines.push(fData.basicCritLine);
          lines.push(`KRITIKUS! ${dmg} sebzés!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
        } else if (roll > 0.25) {
          dmg = calcDamage(19 + bonusAtk, isRec);
          SFX.hit();
          lines.push(`Egész jól elsült: ${dmg} sebzés!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
        } else {
          dmg = calcDamage(9 + bonusAtk, isRec);
          SFX.miss();
          lines.push(fData.basicFlopLine);
          lines.push(`Csak ${dmg} sebzés, de legalább vicces volt!`);
        }
      } else if (fId === "orsi") {
        dmg = calcDamage(fData.atk + bonusAtk, isRec);
        b.enemyConfused = 2;
        SFX.special();
        lines.push(fData.basicLine);
        lines.push(`${dmg} sebzés + ${boss.name} 2 körre ÖSSZEZAVARODOTT!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
      } else if (fId === "adi") {
        const crit = Math.random() < 0.35;
        dmg = calcDamage((fData.atk + bonusAtk) * (crit ? 1.55 : 1.05), isRec);
        crit ? SFX.superHit() : SFX.hit();
        lines.push(fData.basicLine);
        lines.push(`${crit ? "HEADSHOT! " : ""}${dmg} tiszta sebzés!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
      }
    } else {
      member.specialCd = 2;
      if (fId === "alex") {
        dmg = calcDamage(16 + bonusAtk, isRec);
        b.enemyStunned = 1;
        SFX.special();
        lines.push(fData.specialLine);
        lines.push(`${dmg} sebzés + ${boss.name} el lett némítva a következő körre!`);
      } else if (fId === "gordon") {
        SFX.heal();
        FRIEND_IDS.forEach(id => {
          const m = state.team[id];
          if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + 40);
        });
        lines.push(fData.specialLine);
        lines.push("Gordon és az összes élő haver +40 HP-t gyógyult!");
      } else if (fId === "ivan") {
        dmg = calcDamage(32 + bonusAtk, isRec);
        member.atkBuff = 10;
        SFX.superHit();
        b.shake = 14;
        lines.push(fData.specialLine);
        lines.push(`${dmg} sebzés + Iván következő támadása felerősödött!${isRec ? " (SZUPER HATÉKONY!)" : ""}`);
      } else if (fId === "balint") {
        if (Math.random() < 0.5) {
          SFX.heal();
          b.balintGirlTimer = 95;
          member.hp = Math.min(member.maxHp, member.hp + 55);
          member.shield = true;
          FRIEND_IDS.forEach(id => {
            if (state.team[id].hp > 0) state.team[id].hp = Math.min(state.team[id].maxHp, state.team[id].hp + 25);
          });
          lines.push(fData.specialSuccessLine);
          lines.push("Bálint +55 HP-t és Pajzsot kapott, a csapat is gyógyult!");
        } else {
          SFX.miss();
          lines.push(fData.specialFailLine);
        }
      } else if (fId === "orsi") {
        const copiedPower = b.enemyLastMove ? b.enemyLastMove.power * 1.45 : 24;
        const copiedName = b.enemyLastMove ? b.enemyLastMove.name : "ellenséges támadás";
        dmg = calcDamage(copiedPower + bonusAtk, isRec);
        SFX.superHit();
        lines.push(fData.specialLine);
        lines.push(`Orsi visszadobta: "${copiedName}"! (${dmg} sebzés${isRec ? " — SZUPER HATÉKONY!" : ""})`);
      } else if (fId === "adi") {
        dmg = calcDamage(26 + bonusAtk, isRec);
        member.stealth = true;
        SFX.special();
        lines.push(fData.specialLine);
        lines.push(`${dmg} lopakodó sebzés + Ádi kikerüli a következő ellenséges támadást!`);
      }
    }

    if (dmg > 0) {
      b.enemyHp = Math.max(0, b.enemyHp - dmg);
      b.flashEnemy = 16;
    }
    if (!isSpecial && member.specialCd > 0) member.specialCd--;

    battleMessage(lines, () => {
      if (b.enemyHp <= 0) handleBossDefeat();
      else enemyTurn();
    });
  }

  function enemyTurn() {
    const b = state.battle;
    const boss = GAME_TEXT.BOSSES[b.bossId];
    const member = state.team[b.friendId];
    const fData = GAME_TEXT.FRIENDS[b.friendId];

    if (b.enemyStunned > 0) {
      b.enemyStunned--;
      SFX.miss();
      battleMessage([`${boss.name} el van némítva, nem tud támadni ebben a körben!`], () => { b.phase = "menu"; });
      return;
    }

    if (b.enemyConfused > 0) {
      b.enemyConfused--;
      if (Math.random() < 0.5) {
        const selfDmg = Math.round(boss.atk * 0.8);
        b.enemyHp = Math.max(0, b.enemyHp - selfDmg);
        b.flashEnemy = 14;
        SFX.hit();
        battleMessage([
          `${boss.name} teljesen össze van zavarodva!`,
          `Zavarában saját magát ütötte meg! (-${selfDmg} HP)`
        ], () => {
          if (b.enemyHp <= 0) handleBossDefeat();
          else b.phase = "menu";
        });
        return;
      }
    }

    const move = boss.moves[Math.floor(Math.random() * boss.moves.length)];
    b.enemyLastMove = move;

    if (member.stealth) {
      member.stealth = false;
      SFX.miss();
      battleMessage([
        move.line,
        `De ${fData.name} lesüketítve elrejtőzött a hívásban — TELJESEN KIKERÜLTE!`
      ], () => { b.phase = "menu"; });
      return;
    }

    let dmg = Math.max(5, Math.round((move.power - b.enemyAtkMod) * (0.9 + Math.random() * 0.2)));
    const lines = [move.line];

    if (member.shield) {
      member.shield = false;
      dmg = Math.round(dmg * 0.45);
      lines.push(`Az extra healer pajzsa felfogta a sebzés nagy részét! (-${dmg} HP)`);
    } else {
      lines.push(`${fData.name} kapott ${dmg} sebzést!`);
    }

    member.hp = Math.max(0, member.hp - dmg);
    b.flashPlayer = 16;
    b.shake = 10;
    SFX.hit();

    battleMessage(lines, () => {
      if (member.hp <= 0) {
        const anyAlive = FRIEND_IDS.some(id => state.team[id].hp > 0);
        if (anyAlive) {
          SFX.defeat();
          battleMessage([fData.faintLine, "Válassz egy másik havert a telefonból!"], () => {
            b.forceSwitch = true;
            openPhone("battle_switch", b.bossId);
          });
        } else {
          SFX.defeat();
          battleMessage([
            fData.faintLine,
            "Mindenki kidőlt! Beni gyorsan hazaszaladt a szobájába pihenni..."
          ], () => {
            healFullTeam();
            state.mapId = "szoba";
            state.player.x = MAP_DATA.maps.szoba.spawn.x * TILE;
            state.player.y = MAP_DATA.maps.szoba.spawn.y * TILE;
            state.battle = null;
            state.mode = "overworld";
            SFX.startBGM("overworld");
            updateTopBar();
          });
        }
      } else {
        b.phase = "menu";
      }
    });
  }

  function handleBossDefeat() {
    const b = state.battle;
    const boss = GAME_TEXT.BOSSES[b.bossId];
    b.phase = "end";

    if (boss.specialRangerWhiten) {
      b.enemyWhitened = true;
      SFX.whiten();
    } else {
      SFX.victory();
    }

    battleMessage([boss.defeatLine, boss.pickupLine], () => {
      if (!state.defeatedBosses.includes(boss.id)) state.defeatedBosses.push(boss.id);
      if (!state.collectedParts.includes(boss.partId)) {
        state.collectedParts.push(boss.partId);
        SFX.item();
      }
      healFullTeam();
      state.battle = null;
      state.mode = "overworld";
      SFX.startBGM("overworld");
      updateTopBar();

      if (state.collectedParts.length >= 6 && !state.remindedAllParts) {
        state.remindedAllParts = true;
        startDialogue(GAME_TEXT.ALL_PARTS_REMINDER);
      }
    });
  }

  function startFinale() {
    state.mode = "finale";
    state.finale.stage = 0;
    state.finale.shake = 0;
    state.finale.flash = 0;
    SFX.stopBGM();

    startDialogue(GAME_TEXT.FINALE_BUILD, () => {
      state.mode = "finale";
      state.finale.stage = 1;
      state.finale.shake = 45;
      state.finale.flash = 30;
      SFX.explosion();

      setTimeout(() => {
        startDialogue(GAME_TEXT.FINALE_EXPLOSION, () => {
          state.mode = "finale";
          state.finale.stage = 2;
          SFX.item();
          startDialogue(GAME_TEXT.FINALE_PENDRIVE, () => {
            state.mode = "finale";
            state.finale.stage = 3;
            state.finale.snow = Array.from({ length: 70 }, () => ({
              x: Math.random() * VIEW_W,
              y: Math.random() * VIEW_H,
              r: 1.5 + Math.random() * 2.5,
              s: 0.6 + Math.random() * 1.4
            }));
            SFX.victory();
            setTimeout(() => SFX.startBGM("finale"), 1100);
          }, "finale");
        }, "finale");
      }, 950);
    }, "finale");
  }

  function activateBattleOption(idx) {
    const b = state.battle;
    if (!b || b.phase !== "menu") return;
    SFX.select();
    if (idx === 0) executePlayerMove(false);
    else if (idx === 1) executePlayerMove(true);
    else if (idx === 2) openPhone("battle_switch", b.bossId);
    else if (idx === 3) {
      battleMessage(["Beni: Inkább később visszajövök! (Elmenekültél a harcból.)"], () => {
        state.battle = null;
        state.mode = "overworld";
        SFX.startBGM("overworld");
      });
    }
  }

  function startFromTitle() {
    SFX.select();
    SFX.startBGM("overworld");
    state.mode = "overworld";
    if (!state.introPlayed) {
      state.introPlayed = true;
      startDialogue(GAME_TEXT.INTRO);
    }
  }

  function handleKeyPress(k) {
    if (state.mode === "title") {
      if (k === "enter" || k === " " || k === "z") startFromTitle();
      return;
    }
    if (state.mode === "dialogue") {
      if (k === "enter" || k === " " || k === "z") advanceDialogue();
      return;
    }
    if (state.mode === "overworld") {
      if (k === "enter" || k === " " || k === "z") interactOverworld();
      else if (k === "t") openPhone("browse");
      return;
    }
    if (state.mode === "phone") {
      if (k === "arrowup" || k === "w") {
        state.phoneCursor = (state.phoneCursor - 1 + FRIEND_IDS.length) % FRIEND_IDS.length;
        SFX.blip();
      } else if (k === "arrowdown" || k === "s") {
        state.phoneCursor = (state.phoneCursor + 1) % FRIEND_IDS.length;
        SFX.blip();
      } else if (k === "enter" || k === " " || k === "z") {
        selectPhoneContact(state.phoneCursor);
      } else if (k === "escape" || k === "x" || k === "t") {
        if (state.phoneContext === "browse") { SFX.cancel(); state.mode = "overworld"; }
        else if (state.phoneContext === "battle_switch" && !state.battle.forceSwitch) { SFX.cancel(); state.mode = "battle"; }
      }
      return;
    }
    if (state.mode === "battle") {
      const b = state.battle;
      if (!b) return;
      if (b.phase === "text") {
        if (k === "enter" || k === " " || k === "z") advanceBattleText();
        return;
      }
      if (b.phase === "menu") {
        if (k === "arrowleft" || k === "a") { b.menuCursor = (b.menuCursor % 2 === 1) ? b.menuCursor - 1 : b.menuCursor + 1; SFX.blip(); }
        if (k === "arrowright" || k === "d") { b.menuCursor = (b.menuCursor % 2 === 0) ? b.menuCursor + 1 : b.menuCursor - 1; SFX.blip(); }
        if (k === "arrowup" || k === "w" || k === "arrowdown" || k === "s") { b.menuCursor = (b.menuCursor + 2) % 4; SFX.blip(); }
        if (k === "enter" || k === " " || k === "z") activateBattleOption(b.menuCursor);
      }
      return;
    }
    if (state.mode === "finale" && state.finale.stage === 3 && k === "r") {
      location.reload();
    }
  }

  function currentMap() { return MAP_DATA.maps[state.mapId]; }

  function isWallTile(map, tx, ty) {
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return true;
    return map.walls.includes(`${tx},${ty}`);
  }

  function getBossAtTile(map, tx, ty) {
    return (map.bosses || []).find(b => b.x === tx && b.y === ty);
  }

  function collides(map, px, py) {
    const box = { x: px + 6, y: py + 12, w: 20, h: 18 };
    const corners = [
      [box.x, box.y], [box.x + box.w, box.y],
      [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]
    ];
    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / TILE);
      const ty = Math.floor(cy / TILE);
      if (isWallTile(map, tx, ty)) return true;
      const boss = getBossAtTile(map, tx, ty);
      if (boss) {
        const bData = GAME_TEXT.BOSSES[boss.id];
        const defeated = state.defeatedBosses.includes(boss.id);
        if (!defeated || bData.specialRangerWhiten) return true;
      }
    }
    return false;
  }

  function updateOverworld() {
    const map = currentMap();
    let dx = 0, dy = 0;
    if (keys["arrowup"] || keys["w"]) { dy = -1; state.player.dir = "fel"; }
    else if (keys["arrowdown"] || keys["s"]) { dy = 1; state.player.dir = "le"; }
    if (keys["arrowleft"] || keys["a"]) { dx = -1; state.player.dir = "bal"; }
    else if (keys["arrowright"] || keys["d"]) { dx = 1; state.player.dir = "jobb"; }

    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

    state.player.moving = (dx !== 0 || dy !== 0);
    if (state.player.moving) {
      const nx = state.player.x + dx * state.player.speed;
      if (!collides(map, nx, state.player.y)) state.player.x = nx;
      const ny = state.player.y + dy * state.player.speed;
      if (!collides(map, state.player.x, ny)) state.player.y = ny;

      state.player.stepTimer++;
      if (state.player.stepTimer % 18 === 0) SFX.step();

      const centerTx = Math.floor((state.player.x + 16) / TILE);
      const centerTy = Math.floor((state.player.y + 20) / TILE);
      const door = (map.doors || []).find(d => d.x === centerTx && d.y === centerTy);
      if (door) {
        SFX.door();
        state.mapId = door.toMap;
        state.player.x = door.toX * TILE;
        state.player.y = door.toY * TILE;
        updateTopBar();
      }
    }
  }

  function interactOverworld() {
    const map = currentMap();
    const cx = Math.floor((state.player.x + 16) / TILE);
    const cy = Math.floor((state.player.y + 16) / TILE);
    const dirOffsets = { le: [0, 1], fel: [0, -1], bal: [-1, 0], jobb: [1, 0] };
    const [ox, oy] = dirOffsets[state.player.dir];
    const targets = [[cx + ox, cy + oy], [cx, cy]];

    for (const [tx, ty] of targets) {
      const obj = (map.interactables || []).find(i => i.x === tx && i.y === ty);
      if (obj) {
        if (obj.type === "bed") {
          healFullTeam();
          SFX.heal();
          startDialogue(GAME_TEXT.BED_INTERACT);
          return;
        }
        if (obj.type === "desk") {
          if (state.collectedParts.length >= 6) startFinale();
          else startDialogue(GAME_TEXT.DESK_NOT_READY(state.collectedParts.length, 6));
          return;
        }
      }
    }

    for (const [tx, ty] of targets) {
      const bEntry = getBossAtTile(map, tx, ty);
      if (bEntry) {
        const boss = GAME_TEXT.BOSSES[bEntry.id];
        const defeated = state.defeatedBosses.includes(boss.id);
        if (defeated) {
          if (boss.specialRangerWhiten) startDialogue(["Ranger továbbra is békésen, vakító fehéren áll itt."]);
          return;
        }
        if (boss.isFinalBoss && state.collectedParts.length < 5) {
          SFX.cancel();
          startDialogue(boss.lockedLines(state.collectedParts.length));
          return;
        }
        const allLines = [...boss.preBattle, boss.beniHint];
        startDialogue(allLines, () => openPhone("boss_start", boss.id), "overworld");
        return;
      }
    }
  }

  // PÁLYASZERKESZTŐ
  const editorPanel = document.getElementById("editorPanel");

  function enterEditor() {
    state.mode = "editor";
    state.editor.camX = 0;
    state.editor.camY = 0;
    if (editorPanel) editorPanel.style.display = "flex";
    updateEditorUI();
  }

  function exitEditor() {
    state.mode = "overworld";
    if (editorPanel) editorPanel.style.display = "none";
  }

  function updateEditorUI() {
    const mapLabel = document.getElementById("edMapName");
    if (mapLabel) mapLabel.textContent = currentMap().name + ` (${state.mapId})`;
  }

  function getCamera() {
    const map = currentMap();
    const mapPxW = map.width * TILE;
    const mapPxH = map.height * TILE;
    if (state.mode === "editor") {
      return {
        x: Math.max(0, Math.min(Math.max(0, mapPxW - VIEW_W), state.editor.camX)),
        y: Math.max(0, Math.min(Math.max(0, mapPxH - VIEW_H), state.editor.camY)),
        offsetX: mapPxW < VIEW_W ? Math.floor((VIEW_W - mapPxW) / 2) : 0,
        offsetY: mapPxH < VIEW_H ? Math.floor((VIEW_H - mapPxH) / 2) : 0
      };
    }
    let cx = state.player.x + 16 - VIEW_W / 2;
    let cy = state.player.y + 16 - VIEW_H / 2;
    cx = Math.max(0, Math.min(Math.max(0, mapPxW - VIEW_W), cx));
    cy = Math.max(0, Math.min(Math.max(0, mapPxH - VIEW_H), cy));
    return {
      x: Math.round(cx),
      y: Math.round(cy),
      offsetX: mapPxW < VIEW_W ? Math.floor((VIEW_W - mapPxW) / 2) : 0,
      offsetY: mapPxH < VIEW_H ? Math.floor((VIEW_H - mapPxH) / 2) : 0
    };
  }

  function applyEditorClick(e, button) {
    if (state.mode !== "editor") return;
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (VIEW_W / rect.width);
    const sy = (e.clientY - rect.top) * (VIEW_H / rect.height);
    const cam = getCamera();
    const wx = sx - cam.offsetX + cam.x;
    const wy = sy - cam.offsetY + cam.y;
    const tx = Math.floor(wx / TILE);
    const ty = Math.floor(wy / TILE);
    const map = currentMap();
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return;

    const key = `${tx},${ty}`;
    const tool = state.editor.tool;

    if (button === 2 || tool === "erase") {
      map.walls = map.walls.filter(w => w !== key);
      map.doors = (map.doors || []).filter(d => !(d.x === tx && d.y === ty));
      map.interactables = (map.interactables || []).filter(i => !(i.x === tx && i.y === ty));
      return;
    }

    if (tool === "wall") {
      if (!map.walls.includes(key)) map.walls.push(key);
    } else if (tool === "door") {
      const targetMap = state.mapId === "szoba" ? "kint" : "szoba";
      const targetSpawn = MAP_DATA.maps[targetMap].spawn;
      map.doors = (map.doors || []).filter(d => !(d.x === tx && d.y === ty));
      map.doors.push({ x: tx, y: ty, toMap: targetMap, toX: targetSpawn.x, toY: targetSpawn.y });
      map.walls = map.walls.filter(w => w !== key);
    } else if (tool === "desk" || tool === "bed") {
      map.interactables = (map.interactables || []).filter(i => !(i.x === tx && i.y === ty));
      map.interactables.push({ x: tx, y: ty, type: tool, label: tool === "desk" ? "PC-asztal" : "Ágy" });
    } else if (tool === "spawn") {
      map.spawn = { x: tx, y: ty };
      state.player.x = tx * TILE;
      state.player.y = ty * TILE;
      // Szinkronizálja a másik pálya ajtajait, hogy ide érkezzen meg Beni!
      const otherMapId = state.mapId === "szoba" ? "kint" : "szoba";
      (MAP_DATA.maps[otherMapId].doors || []).forEach(d => {
        if (d.toMap === state.mapId) { d.toX = tx; d.toY = ty; }
      });
    } else if (tool === "boss") {
      map.bosses = map.bosses || [];
      const existing = map.bosses.find(b => b.id === state.editor.bossId);
      if (existing) { existing.x = tx; existing.y = ty; }
      else map.bosses.push({ id: state.editor.bossId, x: tx, y: ty });
      map.walls = map.walls.filter(w => w !== key);
    }
  }

  canvas.addEventListener("contextmenu", e => { if (state.mode === "editor") e.preventDefault(); });
  canvas.addEventListener("mousedown", e => {
    SFX.unlock();
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (VIEW_W / rect.width);
    const sy = (e.clientY - rect.top) * (VIEW_H / rect.height);

    if (state.mode === "editor") {
      state.editor.mouseDown = true;
      state.editor.mouseButton = e.button;
      applyEditorClick(e, e.button);
      return;
    }
    if (state.mode === "title") { startFromTitle(); return; }
    if (state.mode === "dialogue") { advanceDialogue(); return; }
    if (state.mode === "phone") {
      // Kattintás a 6 kontakt sorára
      const px = 140, py = 26, pw = 360;
      FRIEND_IDS.forEach((id, idx) => {
        const iy = py + 52 + idx * 52;
        if (sx >= px + 16 && sx <= px + pw - 16 && sy >= iy && sy <= iy + 44) {
          state.phoneCursor = idx;
          selectPhoneContact(idx);
        }
      });
      return;
    }
    if (state.mode === "battle" && state.battle) {
      if (state.battle.phase === "text") { advanceBattleText(); return; }
      if (state.battle.phase === "menu") {
        for (let i = 0; i < 4; i++) {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const bx = 24 + col * 300;
          const by = VIEW_H - 116 + row * 50;
          if (sx >= bx && sx <= bx + 290 && sy >= by && sy <= by + 44) {
            state.battle.menuCursor = i;
            activateBattleOption(i);
            return;
          }
        }
      }
    }
  });

  canvas.addEventListener("mousemove", e => {
    if (state.mode === "editor" && state.editor.mouseDown && (state.editor.tool === "wall" || state.editor.tool === "erase" || state.editor.mouseButton === 2)) {
      applyEditorClick(e, state.editor.mouseButton);
    }
  });
  window.addEventListener("mouseup", () => { state.editor.mouseDown = false; });

  window.editorSetTool = (t) => { state.editor.tool = t; };
  window.editorSetBoss = (id) => { state.editor.bossId = id; state.editor.tool = "boss"; };
  window.editorSwitchMap = () => {
    state.mapId = state.mapId === "szoba" ? "kint" : "szoba";
    state.editor.camX = 0;
    state.editor.camY = 0;
    updateEditorUI();
    updateTopBar();
  };
  window.editorDownload = () => {
    const content =
      "// =========================================================\n" +
      "// PÁLYAADATOK (Pályaszerkesztőből mentve)\n" +
      "// Mielőtt odaadod Beninek, állítsd EDITOR_ENABLED: false -ra!\n" +
      "// =========================================================\n\n" +
      "const MAP_DATA = " + JSON.stringify(MAP_DATA, null, 2) + ";\n";
    const blob = new Blob([content], { type: "application/javascript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "map_data.js";
    a.click();
  };
  window.editorClose = () => exitEditor();
  window.uiOpenPhone = () => { SFX.unlock(); if (state.mode === "overworld") openPhone("browse"); };
  window.uiToggleMute = () => { SFX.unlock(); SFX.toggleMute(); updateTopBar(); };

  function drawPlaceholderCharacter(x, y, w, h, color, label, isWhite = false) {
    ctx.save();
    ctx.fillStyle = isWhite ? "#ffffff" : color;
    ctx.fillRect(x + w * 0.22, y + h * 0.36, w * 0.56, h * 0.46);
    ctx.fillStyle = isWhite ? "#f8fafc" : "#fde68a";
    ctx.fillRect(x + w * 0.26, y + h * 0.1, w * 0.48, h * 0.3);
    ctx.fillStyle = isWhite ? "#cbd5e1" : "#111827";
    ctx.fillRect(x + w * 0.35, y + h * 0.21, Math.max(2, w * 0.08), Math.max(2, h * 0.08));
    ctx.fillRect(x + w * 0.57, y + h * 0.21, Math.max(2, w * 0.08), Math.max(2, h * 0.08));
    ctx.fillStyle = isWhite ? "#e2e8f0" : "#1e293b";
    ctx.fillRect(x + w * 0.28, y + h * 0.82, w * 0.16, h * 0.14);
    ctx.fillRect(x + w * 0.56, y + h * 0.82, w * 0.16, h * 0.14);
    ctx.strokeStyle = isWhite ? "#94a3b8" : "#000000";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    if (label && w >= 48) {
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fillRect(x, y + h - 18, w, 18);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText(label.slice(0, 14), x + w / 2, y + h - 5);
    }
    ctx.restore();
  }

  function drawFallbackMap(map) {
    const isRoom = state.mapId === "szoba";
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        ctx.fillStyle = isRoom
          ? ((x + y) % 2 === 0 ? "#c8a97e" : "#bfa074")
          : ((x + y) % 2 === 0 ? "#4ade80" : "#3ec970");
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    if (!isRoom) {
      ctx.fillStyle = "#d6c5a3";
      ctx.fillRect(5 * TILE, 5 * TILE, TILE, 11 * TILE);
      ctx.fillRect(5 * TILE, 10 * TILE, 20 * TILE, TILE);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(3 * TILE, 2 * TILE, 5 * TILE, 3 * TILE);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(3 * TILE - 4, 2 * TILE - 6, 5 * TILE + 8, 22);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("BENI HÁZA", 5.5 * TILE, 3.8 * TILE);
    }

    map.walls.forEach(w => {
      const [wx, wy] = w.split(",").map(Number);
      if (isRoom) {
        ctx.fillStyle = "#475569";
        ctx.fillRect(wx * TILE, wy * TILE, TILE, TILE);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(wx * TILE, wy * TILE, TILE, TILE);
      } else {
        if (wx >= 3 && wx <= 7 && wy >= 2 && wy <= 4) return;
        ctx.fillStyle = "#166534";
        ctx.fillRect(wx * TILE + 2, wy * TILE + 2, TILE - 4, TILE - 4);
      }
    });

    (map.doors || []).forEach(d => {
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(d.x * TILE + 4, d.y * TILE + 4, TILE - 8, TILE - 8);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("AJTÓ", d.x * TILE + 16, d.y * TILE + 19);
    });

    if (isRoom) {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(1 * TILE + 2, 1 * TILE + 2, 2 * TILE - 4, TILE - 4);
      ctx.fillStyle = "#fff";
      ctx.fillRect(1 * TILE + 6, 1 * TILE + 6, 18, 12);
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ÁGY", 2 * TILE, 1.8 * TILE);

      ctx.fillStyle = "#78350f";
      ctx.fillRect(9 * TILE + 2, 1 * TILE + 2, 2 * TILE - 4, TILE - 4);
      ctx.fillStyle = state.collectedParts.length >= 6 ? "#22c55e" : "#94a3b8";
      ctx.fillRect(9.5 * TILE, 1.2 * TILE, 32, 14);
      ctx.fillStyle = "#fff";
      ctx.fillText("PC ASZTAL", 10 * TILE, 1.85 * TILE);
    }
  }

  function drawWordWrap(text, x, y, maxW, lineH) {
    const words = text.split(" ");
    let line = "";
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
  }

  function drawRetroBox(x, y, w, h, bg = "#0f172a", border = "#f8fafc") {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  }

  function renderTitle() {
    if (hasImg("cs_title.png")) {
      ctx.drawImage(images["cs_title.png"], 0, 0, VIEW_W, VIEW_H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let i = 0; i < 30; i++) {
        const sx = (i * 73 + state.tick * 0.4) % VIEW_W;
        const sy = (i * 41 + state.tick * (0.7 + (i % 3) * 0.3)) % VIEW_H;
        ctx.fillRect(sx, sy, 3, 3);
      }

      drawRetroBox(60, 75, VIEW_W - 120, 160, "rgba(15,23,42,0.92)", "#facc15");
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText(GAME_TEXT.TITLE, VIEW_W / 2, 138);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 18px monospace";
      ctx.fillText("★ " + GAME_TEXT.SUBTITLE + " ★", VIEW_W / 2, 178);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "13px monospace";
      ctx.fillText("Gyűjtsd össze a 6 PC alkatrészt a haverok segítségével!", VIEW_W / 2, 214);
    }

    if (Math.floor(state.tick / 28) % 2 === 0) {
      drawRetroBox(160, 310, VIEW_W - 320, 48, "#16a34a", "#fff");
      ctx.fillStyle = "#fff";
      ctx.font = "bold 17px monospace";
      ctx.textAlign = "center";
      ctx.fillText("NYOMJ SPACE-T VAGY KATTINTS!", VIEW_W / 2, 340);
    }
  }

  function renderOverworld() {
    const map = currentMap();
    const cam = getCamera();
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(cam.offsetX - cam.x, cam.offsetY - cam.y);

    if (hasImg(map.image)) {
      ctx.drawImage(images[map.image], 0, 0, map.width * TILE, map.height * TILE);
    } else {
      drawFallbackMap(map);
    }

    (map.bosses || []).forEach(bEntry => {
      const bData = GAME_TEXT.BOSSES[bEntry.id];
      if (!bData) return;
      const defeated = state.defeatedBosses.includes(bData.id);
      if (defeated && !bData.specialRangerWhiten) return;

      const bx = bEntry.x * TILE;
      const by = bEntry.y * TILE;

      if (bData.isFinalBoss && !defeated) {
        ctx.fillStyle = state.collectedParts.length >= 5
          ? "rgba(239,68,68,0.35)"
          : "rgba(100,116,139,0.4)";
        ctx.beginPath();
        ctx.arc(bx + 16, by + 18, 20 + Math.sin(state.tick * 0.1) * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      const spriteName = (defeated && bData.specialRangerWhiten) ? bData.owDefeatedSprite : bData.owSprite;
      if (hasImg(spriteName)) {
        ctx.drawImage(images[spriteName], bx, by, TILE, TILE);
      } else {
        drawPlaceholderCharacter(bx, by, TILE, TILE, bData.color, "", defeated && bData.specialRangerWhiten);
      }

      ctx.fillStyle = "rgba(0,0,0,0.72)";
      const label = defeated ? "Ranger (Fehér)" : `${bData.name} [${bData.partName}]`;
      ctx.font = "bold 10px monospace";
      const tw = ctx.measureText(label).width + 8;
      ctx.fillRect(bx + 16 - tw / 2, by - 16, tw, 13);
      ctx.fillStyle = bData.isFinalBoss && state.collectedParts.length < 5 ? "#94a3b8" : "#facc15";
      ctx.textAlign = "center";
      ctx.fillText(label, bx + 16, by - 6);
    });

    const bob = state.player.moving ? Math.sin(state.tick * 0.35) * 2 : 0;
    const px = Math.round(state.player.x);
    const py = Math.round(state.player.y + bob);
    const dirFile = `ow_beni_${state.player.dir}.png`;
    if (hasImg(dirFile)) {
      ctx.drawImage(images[dirFile], px, py, TILE, TILE);
    } else if (state.player.dir === "jobb" && hasImg("ow_beni_bal.png")) {
      ctx.save();
      ctx.translate(px + TILE, py);
      ctx.scale(-1, 1);
      ctx.drawImage(images["ow_beni_bal.png"], 0, 0, TILE, TILE);
      ctx.restore();
    } else if (hasImg("ow_beni_le.png")) {
      ctx.drawImage(images["ow_beni_le.png"], px, py, TILE, TILE);
    } else {
      drawPlaceholderCharacter(px, py, TILE, TILE, "#38bdf8", "");
    }

    if (state.mode === "editor") {
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= map.width; x++) {
        ctx.beginPath(); ctx.moveTo(x * TILE, 0); ctx.lineTo(x * TILE, map.height * TILE); ctx.stroke();
      }
      for (let y = 0; y <= map.height; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * TILE); ctx.lineTo(map.width * TILE, y * TILE); ctx.stroke();
      }
      ctx.fillStyle = "rgba(239, 68, 68, 0.45)";
      map.walls.forEach(w => {
        const [wx, wy] = w.split(",").map(Number);
        ctx.fillRect(wx * TILE, wy * TILE, TILE, TILE);
      });
      (map.doors || []).forEach(d => {
        ctx.fillStyle = "rgba(59, 130, 246, 0.65)";
        ctx.fillRect(d.x * TILE, d.y * TILE, TILE, TILE);
        ctx.fillStyle = "#fff"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText("AJTÓ", d.x * TILE + 16, d.y * TILE + 20);
      });
      (map.interactables || []).forEach(it => {
        ctx.fillStyle = it.type === "desk" ? "rgba(34, 197, 94, 0.65)" : "rgba(234, 179, 8, 0.65)";
        ctx.fillRect(it.x * TILE, it.y * TILE, TILE, TILE);
        ctx.fillStyle = "#000"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
        ctx.fillText(it.type === "desk" ? "PC" : "ÁGY", it.x * TILE + 16, it.y * TILE + 20);
      });
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 3;
      ctx.strokeRect(map.spawn.x * TILE + 2, map.spawn.y * TILE + 2, TILE - 4, TILE - 4);
    }

    ctx.restore();

    if (state.collectedParts.length >= 6 && state.mode === "overworld") {
      drawRetroBox(110, 8, VIEW_W - 220, 28, "rgba(22,163,74,0.92)", "#bbf7d0");
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("★ Minden megvan! Menj a szobádba a PC-asztalhoz! ★", VIEW_W / 2, 26);
    }
  }

  function renderDialogueBox(text, showNextHint = true) {
    drawRetroBox(16, VIEW_H - 122, VIEW_W - 32, 108, "rgba(15,23,42,0.96)", "#f8fafc");
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px monospace";
    ctx.textAlign = "left";
    drawWordWrap(text, 34, VIEW_H - 90, VIEW_W - 68, 22);

    if (showNextHint && Math.floor(state.tick / 20) % 2 === 0) {
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "right";
      ctx.fillText("▼ SPACE / KATT", VIEW_W - 32, VIEW_H - 26);
    }
  }

  function renderPhone() {
    ctx.fillStyle = "rgba(0,0,0,0.68)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const px = 140, py = 26, pw = 360, ph = 396;
    drawRetroBox(px, py, pw, ph, "#1e293b", "#38bdf8");

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 17px monospace";
    ctx.textAlign = "center";
    const header = state.phoneContext === "boss_start"
      ? "📱 KIT HÍVSZ FEL A HARCBA?"
      : state.phoneContext === "battle_switch"
        ? "📱 HAVER CSERÉJE"
        : "📱 BENI TELEFONJA (KONTAKTOK)";
    ctx.fillText(header, px + pw / 2, py + 32);

    const boss = state.pendingBossId ? GAME_TEXT.BOSSES[state.pendingBossId] : null;

    FRIEND_IDS.forEach((id, idx) => {
      const f = GAME_TEXT.FRIENDS[id];
      const m = state.team[id];
      const iy = py + 52 + idx * 52;
      const selected = idx === state.phoneCursor;

      ctx.fillStyle = selected ? "#334155" : "#0f172a";
      ctx.fillRect(px + 16, iy, pw - 32, 44);
      ctx.strokeStyle = selected ? "#facc15" : "#475569";
      ctx.lineWidth = selected ? 2.5 : 1;
      ctx.strokeRect(px + 16, iy, pw - 32, 44);

      ctx.fillStyle = f.color;
      ctx.fillRect(px + 24, iy + 8, 28, 28);
      if (hasImg(f.sprite)) ctx.drawImage(images[f.sprite], px + 24, iy + 8, 28, 28);

      ctx.textAlign = "left";
      ctx.fillStyle = m.hp <= 0 ? "#64748b" : "#fff";
      ctx.font = "bold 14px monospace";
      const recTag = (boss && boss.recommendedFriend === id) ? " ★ AJÁNLOTT!" : "";
      ctx.fillText(`${selected ? "▶ " : ""}${f.name}${recTag}`, px + 62, iy + 20);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "11px monospace";
      ctx.fillText(`${f.role} | HP: ${m.hp}/${m.maxHp}`, px + 62, iy + 36);
    });

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("↑/↓ vagy Kattintás  •  ENTER hívás  •  ESC bezár", px + pw / 2, py + ph - 14);
  }

  function drawHpBar(x, y, w, hp, maxHp, name, subText) {
    drawRetroBox(x, y, w, 58, "rgba(15,23,42,0.92)", "#e2e8f0");
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "left";
    ctx.fillText(name, x + 12, y + 20);

    const ratio = Math.max(0, Math.min(1, hp / maxHp));
    ctx.fillStyle = "#334155";
    ctx.fillRect(x + 12, y + 27, w - 24, 12);
    ctx.fillStyle = ratio > 0.5 ? "#22c55e" : ratio > 0.25 ? "#facc15" : "#ef4444";
    ctx.fillRect(x + 12, y + 27, Math.round((w - 24) * ratio), 12);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "11px monospace";
    ctx.fillText(`HP: ${hp}/${maxHp} ${subText || ""}`, x + 12, y + 51);
  }

  function renderBattle() {
    const b = state.battle;
    if (!b) return;
    const boss = GAME_TEXT.BOSSES[b.bossId];
    const fData = GAME_TEXT.FRIENDS[b.friendId];
    const member = state.team[b.friendId];

    ctx.save();
    if (b.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      b.shake--;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H - 130);
    grad.addColorStop(0, "#1e293b");
    grad.addColorStop(0.65, "#334155");
    grad.addColorStop(1, "#1e3a2f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.fillStyle = "rgba(15,23,42,0.45)";
    ctx.beginPath(); ctx.ellipse(480, 178, 92, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(162, 294, 96, 26, 0, 0, Math.PI * 2); ctx.fill();

    const ex = 408, ey = 46, es = 144;
    if (b.flashEnemy > 0) b.flashEnemy--;
    if (b.flashEnemy % 4 < 2) {
      const eSprite = b.enemyWhitened ? boss.battleDefeatedSprite : boss.battleSprite;
      if (hasImg(eSprite)) {
        ctx.drawImage(images[eSprite], ex, ey, es, es);
      } else {
        drawPlaceholderCharacter(ex, ey, es, es, boss.color, b.enemyWhitened ? "Ranger (FEHÉR)" : boss.name, b.enemyWhitened);
      }
      if (b.enemyWhitened && !hasImg(boss.battleDefeatedSprite) && hasImg(boss.battleSprite)) {
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.fillRect(ex, ey, es, es);
      }
    }

    const fx = 90, fy = 160, fs = 144;
    if (b.flashPlayer > 0) b.flashPlayer--;
    if (b.flashPlayer % 4 < 2) {
      if (member.stealth) ctx.globalAlpha = 0.45;
      if (hasImg(fData.sprite)) ctx.drawImage(images[fData.sprite], fx, fy, fs, fs);
      else drawPlaceholderCharacter(fx, fy, fs, fs, fData.color, fData.name);
      ctx.globalAlpha = 1;
    }

    if (b.balintGirlTimer > 0) {
      b.balintGirlTimer--;
      const gx = 225, gy = 195, gs = 96;
      if (hasImg("battle_balint_csaj.png")) ctx.drawImage(images["battle_balint_csaj.png"], gx, gy, gs, gs);
      else drawPlaceholderCharacter(gx, gy, gs, gs, "#f472b6", "Extra Healer ♥");
    }

    const enemyStatus = [
      b.enemyStunned > 0 ? "[NÉMÍTVA]" : "",
      b.enemyConfused > 0 ? "[ZAVARODOTT]" : ""
    ].filter(Boolean).join(" ");
    drawHpBar(26, 26, 260, b.enemyHp, b.enemyMaxHp, boss.name, enemyStatus);

    const playerStatus = [
      member.shield ? "[PAJZS]" : "",
      member.stealth ? "[STEALTH]" : "",
      member.atkBuff > 0 ? "[ATK+]" : ""
    ].filter(Boolean).join(" ");
    drawHpBar(352, 232, 262, member.hp, member.maxHp, fData.name, playerStatus);

    ctx.restore();

    if (b.phase === "text") {
      const full = b.textQueue[b.textIdx] || "";
      renderDialogueBox(full.slice(0, Math.floor(b.textChars)), true);
    } else if (b.phase === "menu") {
      drawRetroBox(12, VIEW_H - 128, VIEW_W - 24, 118, "#0f172a", "#f8fafc");
      const opts = [
        { title: "⚔ " + fData.basicName, sub: fData.basicDesc, disabled: false },
        {
          title: "★ " + fData.specialName,
          sub: member.specialCd > 0 ? `Töltődik (${member.specialCd} kör)` : fData.specialDesc,
          disabled: member.specialCd > 0
        },
        { title: "📱 Telefon (Haver csere)", sub: "Hívj be másik barátot!", disabled: false },
        { title: "🏃 Menekülés", sub: "Vissza a térképre", disabled: false }
      ];

      opts.forEach((opt, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 24 + col * 300;
        const by = VIEW_H - 116 + row * 50;
        const bw = 290, bh = 44;
        const sel = b.menuCursor === i;

        ctx.fillStyle = sel ? "#1e40af" : "#1e293b";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = sel ? "#facc15" : "#475569";
        ctx.lineWidth = sel ? 2.5 : 1;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.textAlign = "left";
        ctx.fillStyle = opt.disabled ? "#64748b" : "#fff";
        ctx.font = "bold 12px monospace";
        const t = (sel ? "▶ " : "") + opt.title;
        ctx.fillText(t.length > 34 ? t.slice(0, 33) + "…" : t, bx + 8, by + 18);

        ctx.fillStyle = opt.disabled ? "#ef4444" : "#cbd5e1";
        ctx.font = "10px monospace";
        const s = opt.sub;
        ctx.fillText(s.length > 42 ? s.slice(0, 41) + "…" : s, bx + 8, by + 34);
      });
    }
  }

  function renderFinale() {
    const f = state.finale;
    ctx.save();
    if (f.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18);
      f.shake--;
    }

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (f.stage === 0) {
      if (hasImg("cs_epites.png")) ctx.drawImage(images["cs_epites.png"], 0, 0, VIEW_W, VIEW_H);
      else {
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = "#78350f"; ctx.fillRect(100, 210, 440, 90);
        ctx.fillStyle = "#334155"; ctx.fillRect(250, 120, 140, 100);
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3; ctx.strokeRect(250, 120, 140, 100);
        ctx.fillStyle = "#facc15"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
        ctx.fillText("BENI ÉPÍTI A PC-T...", VIEW_W / 2, 85);
      }
    } else if (f.stage === 1) {
      if (hasImg("cs_robbanas.png")) ctx.drawImage(images["cs_robbanas.png"], 0, 0, VIEW_W, VIEW_H);
      else {
        ctx.fillStyle = "#450a0a"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.arc(VIEW_W / 2, 190, 120 + Math.sin(state.tick * 0.4) * 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.arc(VIEW_W / 2, 190, 75, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "bold 46px monospace"; ctx.textAlign = "center";
        ctx.fillText("BÚÚÚM!!", VIEW_W / 2, 205);
      }
    } else if (f.stage === 2) {
      if (hasImg("cs_pendrive.png")) ctx.drawImage(images["cs_pendrive.png"], 0, 0, VIEW_W, VIEW_H);
      else {
        ctx.fillStyle = "#1c1917"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = "rgba(56,189,248,0.22)";
        ctx.beginPath(); ctx.arc(VIEW_W / 2, 180, 95 + Math.sin(state.tick * 0.1) * 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#94a3b8"; ctx.fillRect(VIEW_W / 2 - 18, 130, 36, 26);
        ctx.fillStyle = "#0ea5e9"; ctx.fillRect(VIEW_W / 2 - 26, 156, 52, 74);
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
        ctx.fillText("STEAM", VIEW_W / 2, 198);
      }
    } else if (f.stage === 3) {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, "#7f1d1d");
      grad.addColorStop(1, "#14532d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.fillStyle = "#fff";
      f.snow.forEach(s => {
        s.y += s.s;
        if (s.y > VIEW_H) { s.y = -4; s.x = Math.random() * VIEW_W; }
        ctx.fillRect(s.x, s.y, s.r, s.r);
      });

      drawRetroBox(46, 54, VIEW_W - 92, 330, "rgba(15,23,42,0.92)", "#facc15");
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 28px monospace";
      ctx.fillText("🎄 BOLDOG KARÁCSONYT, BENI! 🎄", VIEW_W / 2, 114);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "15px monospace";
      ctx.fillText("A PC ugyan felrobbant, de a pendrive túlélte!", VIEW_W / 2, 158);

      drawRetroBox(100, 186, VIEW_W - 200, 80, "#1e3a8a", "#38bdf8");
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 13px monospace";
      ctx.fillText("A PENDRIVE-ON TALÁLT STEAM JÁTÉK:", VIEW_W / 2, 212);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 22px monospace";
      ctx.fillText(GAME_TEXT.STEAM_GAME_NAME, VIEW_W / 2, 248);

      ctx.fillStyle = "#86efac";
      ctx.font = "14px monospace";
      drawWordWrap(GAME_TEXT.CHRISTMAS_MESSAGE, VIEW_W / 2, 305, VIEW_W - 140, 20);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px monospace";
      ctx.fillText("(Nyomj R-t az újrakezdéshez)", VIEW_W / 2, 366);
    }

    if (f.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${f.flash / 30})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      f.flash--;
    }
    ctx.restore();
  }

  function updateTopBar() {
    const locEl = document.getElementById("hudLocation");
    const partsEl = document.getElementById("hudParts");
    const muteBtn = document.getElementById("btnMute");
    if (locEl) locEl.textContent = currentMap().name;
    if (muteBtn) muteBtn.textContent = SFX.isMuted() ? "🔇 Némítva (M)" : "🔊 Hang BE (M)";

    if (partsEl) {
      const allParts = [
        { id: "ram", label: "RAM" },
        { id: "cpu", label: "CPU" },
        { id: "gephaz", label: "Gépház" },
        { id: "alaplap", label: "Alaplap" },
        { id: "ssd", label: "SSD" },
        { id: "gpu", label: "GPU" }
      ];
      partsEl.innerHTML = allParts.map(p => {
        const got = state.collectedParts.includes(p.id);
        return `<span class="part-badge ${got ? "got" : ""}">${got ? "✓" : "○"} ${p.label}</span>`;
      }).join("");
    }
  }
  updateTopBar();

  function loop() {
    state.tick++;

    if (state.mode === "editor") {
      if (keys["arrowleft"] || keys["a"]) state.editor.camX -= 8;
      if (keys["arrowright"] || keys["d"]) state.editor.camX += 8;
      if (keys["arrowup"] || keys["w"]) state.editor.camY -= 8;
      if (keys["arrowdown"] || keys["s"]) state.editor.camY += 8;
    }

    if (state.mode === "overworld") updateOverworld();

    if (state.mode === "dialogue") {
      const line = state.dialogueQueue[state.dialogueIndex] || "";
      if (state.dialogueChars < line.length) {
        state.dialogueChars += 0.9;
        if (Math.floor(state.dialogueChars) % 3 === 0 && state.tick % 2 === 0) SFX.blip();
      }
    }

    if (state.mode === "battle" && state.battle && state.battle.phase === "text") {
      const line = state.battle.textQueue[state.battle.textIdx] || "";
      if (state.battle.textChars < line.length) {
        state.battle.textChars += 0.95;
        if (Math.floor(state.battle.textChars) % 3 === 0 && state.tick % 2 === 0) SFX.blip();
      }
    }

    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    if (state.mode === "title") renderTitle();
    else if (state.mode === "overworld" || state.mode === "editor") renderOverworld();
    else if (state.mode === "dialogue") {
      if (state.dialogueReturnMode === "finale") renderFinale();
      else renderOverworld();
      const full = state.dialogueQueue[state.dialogueIndex] || "";
      renderDialogueBox(full.slice(0, Math.floor(state.dialogueChars)), true);
    } else if (state.mode === "phone") {
      if (state.battle) renderBattle();
      else renderOverworld();
      renderPhone();
    } else if (state.mode === "battle") renderBattle();
    else if (state.mode === "finale") renderFinale();

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
