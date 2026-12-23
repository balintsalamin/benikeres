// =========================================================
// DIALÓGUSOK ÉS SZÖVEGEK — ITT ÍRHATSZ ÁT MINDENT!
// Csak az idézőjelek ("...") közötti részeket írd át nyugodtan.
// =========================================================

const GAME_TEXT = {
  TITLE: "BENI A PC NYOMÁBAN és most lehet hogy nem veri ki",
  SUBTITLE: "Boldog karácsonyt",
  STEAM_GAME_NAME: "SPORE (vagy vmi szar abban az arkategoriaban)", // <-- Ezt írd át a megvett játék nevére!
  CHRISTMAS_MESSAGE: "A kurva anyád Beni!",

  // -------------------------------------------------------
  // 1. INTRO (Beni szobája)
  // -------------------------------------------------------
  INTRO: [
    "Beni: *ásít* Fúú... végre felkeltem.",
    "Beni: Ni**er!",
    "Beni: Akarok egy pc-t, mert nem fut el semmi a szar laptopomon",
    "Beni: Geci jó, hogy vannak kurváim akiket felhívhatok, hogy segítsenek",
    "(Irányítás: WASD = Séta | SPACE = Interakció | T = Telefon)"
  ],

  BED_INTERACT: [
    "Beni: Az ágyam. Most jól kivertem! (Mindenki HP-ja maxon!)"
  ],

  DESK_NOT_READY: (collected, total) => [
    'Beni: Itt fogom összerakni a gépet Gordonnal és Bálinttal, mert akkor én majd a faszomat fogom verni, de csak ${collected}/${total} alkatrészem van meg.',
    "Beni: Ni**er!"
  ],

  ALL_PARTS_REMINDER: [
    "Beni: MEGVAN MIND A 6 ALKATRÉSZ! Végre kiverhetem megint, 4k Bonnie Blue jövök! Ja és összerakhatom a gépet."
  ],

  // -------------------------------------------------------
  // 2. A 6 BARÁT (Beni telefonjában lévő "Kurvák")
  // -------------------------------------------------------
  FRIENDS: {
    alex: {
      name: "Alex",
      role: "Spam Fighter",
      specialtyPart: "Videókártya",
      color: "#ef4444",
      sprite: "battle_alex.png",
      maxHp: 110,
      atk: 16,
      callIn: "Alex: Szia Beni, okke Beni",
      basicName: "Van ez a horror film, nézzük már meg, eskü jó! (Nem az)",
      basicDesc: "2–4 gyors ütés egymás után (Spam)",
      basicLine: "Alex elkezdett áradozni egy horrorfilmről — megállíthatatlan spam!",
      specialName: "Csúszdáztatás",
      specialDesc: "Megcsúszdáztatja az ellenfelet (1 kör bénítás + sebzés)",
      specialLine: "Alex MEGCSÚSZDÁZTATTA az ellenfelet! besz1 - besz2 - besz1 - ...",
      faintLine: "Alex elnémította saját magát és kilépett a hívásból..."
    },
    gordon: {
      name: "Gordon",
      role: "Emotional Damage / Healer",
      specialtyPart: "RAM",
      color: "#3b82f6",
      sprite: "battle_gordon.png",
      maxHp: 115,
      atk: 18,
      callIn: "Gordon: BENI MONDTAM MÁR, HOGY NEM JÖVÖK FIFA!",
      basicName: "Kiteszlek a Steam Familyből",
      basicDesc: "Érzelmi sebzés + csökkenti az ellenfél támadását",
      basicLine: "Gordon: 'Kiteszlek a Steam Familyből!' — BRUTÁLIS érzelmi sebzés!",
      specialName: "Guys vettem egy új játékot a Steam Familybe",
      specialDesc: "Gyógyítja Gordont és az egész csapatot!",
      specialLine: "Gordon: 'Guys, vettem egy új játékot a Steam Familybe!' — Mindenki feléledt!",
      faintLine: "Gordonnak elment a nete és ledobta a Parsec..."
    },
    ivan: {
      name: "Iván",
      role: "Heavy Attacker",
      specialtyPart: "CPU",
      color: "#a855f7",
      sprite: "battle_ivan.png",
      maxHp: 110,
      atk: 24,
      callIn: "Iván: Hallod írtam egy számot, hogy...",
      basicName: "Erről írok egy számot",
      basicDesc: "Nagyon erős nehéz támadás",
      basicLine: "Iván: 'Erről írok egy számot!' — Kemény riffel sújtott le!",
      specialName: "Nagyon menő gitárszóló",
      specialDesc: "Hatalmas sebzés + felerősíti a következő ütését",
      specialLine: "Iván eljátszotta a Riptide-ot! Az ellenfél meg sem tud szólalni.",
      faintLine: "Ivánnak elszakadt a húrja, most hangolnia kell és a faszát verni nonchalantan..."
    },
    balint: {
      name: "Bálint",
      role: "Random Output Fighter",
      specialtyPart: "Gépház",
      color: "#f59e0b",
      sprite: "battle_balint.png",
      extraSprite: "battle_balint_csaj.png",
      maxHp: 115,
      atk: 20,
      callIn: "Bálint: Szia Beni",
      basicName: "Jooo ez nagyon vicces lenne megcsinalni",
      basicDesc: "Teljesen random sebzés (óriási crit vagy vicces flop)",
      basicLine: "Bálint: 'Jooo ez nagyon vicces lenne megcsinalni!'",
      basicCritLine: "Bálint az okos a szép a szexy a magyar Marlon ötlete VALAHOGY ZSENIÁLISAN MŰKÖDÖTT! Óriási találat!",
      basicFlopLine: "Bálint terve kicsit félrement... de azért megütötte az ellenfelet!",
      specialName: "Szerez egy csajt (50/50)",
      specialDesc: "50% esély: jön egy extra healer (nagy heal + pajzs)! 50%: Beni tanácsára egy fasz képet küldött a csajnak. (letiltotta)",
      specialSuccessLine: "Bálintnak BEJÖTT az 50/50! Megérkezett az extra healer és mindenkit felgyógyított!",
      specialFailLine: "Bálint megpróbált csajozni... sajnos most ghostolták. (0 hatás)",
      faintLine: "Bálint megtudta, hogy a talking stage reagált az üzenetére szóval elment..."
    },
    orsi: {
      name: "Orsi",
      role: "Confuser",
      specialtyPart: "Alaplap",
      color: "#ec4899",
      sprite: "battle_orsi.png",
      maxHp: 105,
      atk: 17,
      callIn: "Orsi: Szia Beniiiiiiiiiiiii!",
      basicName: "Uuu ne nézzétek meg a diákomat",
      basicDesc: "Megzavarja az ellenfelet (lehet, hogy magát üti meg!)",
      basicLine: "Orsi: 'Uuu ne nézzétek meg a diákomat!' — Az ellenfél teljesen összezavarodott!",
      specialName: "Tessék??",
      specialDesc: "Lemásolja és visszadobja az ellenfél előző támadását!",
      specialLine: "Orsi: 'Tessék??' — Tökéletesen lemásolta az ellenfél előző támadását!",
      faintLine: "Orsi: 'Tessék??' — és inkább elsétált a harcból..."
    },
    adi: {
      name: "Ádi",
      role: "Straight Damager / Stealth",
      specialtyPart: "SSD",
      color: "#10b981",
      sprite: "battle_adi.png",
      maxHp: 105,
      atk: 22,
      callIn: "Ádi: Szia Beni jössz SOT?",
      basicName: "Pro Valorant player",
      basicDesc: "Pontos, megbízható sebzés headshot crit eséllyel",
      basicLine: "Ádi előkapta a Vandalt — tiszta Pro Valorant player lövés!",
      specialName: "*bent van a hívásban lesüketítve órákon keresztül*",
      specialDesc: "Stealth: kikerüli a következő ütést + lopakodó nagy sebzés!",
      specialLine: "Ádi órák óta lesüketítve van a hívásban... majd megszólalt a tökéletes comms-jaival",
      faintLine: "Ádi teljesen AFK lett a hívásban..."
    }
  },

  // -------------------------------------------------------
  // 3. A 6 BOSS (ALKATRÉSZ-ŐRZŐK)
  // -------------------------------------------------------
  BOSSES: {
    bruinsma: {
      id: "bruinsma",
      name: "Bruinsma tanárúr",
      partId: "ram",
      partName: "RAM",
      recommendedFriend: "gordon",
      isFinalBoss: false,
      owSprite: "ow_bruinsma.png",
      battleSprite: "battle_bruinsma.png",
      itemSprite: "item_ram.png",
      color: "#2563eb",
      maxHp: 120,
      atk: 15,
      preBattle: [
        "Bruinsma tanárúr: Álljon meg, Beni! Ez a RAM itt az iskola tulajdona!",
        "Bruinsma tanárúr: Csak akkor kaphatja meg, ha kiállja a feleltetést!"
      ],
      beniHint: "Beni: Aah, ebben pont Gordon tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Röpdolgozat", power: 14, line: "Bruinsma tanárúrnak elege lett abból hogy különböző rasszokat hozol fel ezért letiltja a ph-t!" },
        { name: "Szigorú pillantás", power: 19, line: "Bruinsma tanárúr miután meghallotta a kérdésedet csak kinevetett!" }
      ],
      defeatLine: "Bruinsma tanárúr: Rendben, Beni... ez most ötös. Vidd a RAM-ot!",
      pickupLine: "Megszerezted a RAM-ot! (1/6 közelebb a PC-hez!)"
    },

    ranger: {
      id: "ranger",
      name: "Ranger",
      partId: "cpu",
      partName: "CPU",
      recommendedFriend: "ivan",
      isFinalBoss: false,
      specialRangerWhiten: true,
      owSprite: "ow_ranger.png",
      owDefeatedSprite: "ow_ranger_feher.png",
      battleSprite: "battle_ranger.png",
      battleDefeatedSprite: "battle_ranger_feher.png",
      itemSprite: "item_cpu.png",
      color: "#7c3aed",
      maxHp: 130,
      atk: 16,
      preBattle: [
        "Ranger: Vau, Vau! (Nem hagyhatom, hogy megszerezd azt a RAM-mot. Már így is eleget verted rám)",
        "Ranger: Vau... (Meg fogom hágni a hulládat ezután)"
      ],
      beniHint: "Beni: Iván lowkey nem verte még ki ma. Ő biztos tud segíteni",
      moves: [
        { name: "Ranger megharap", power: 15, line: "Ranger lendületből támadott!" },
        { name: "Ranger herénharap", power: 20, line: "Ranger max fordulatszámon rontott neked!" }
      ],
      defeatLine: "Ranger nem halt meg... egyszerűen csak teljesen FEHÉR lett! Közben elejtette a CPU-t.",
      pickupLine: "Megszerezted a CPU-t! (Ranger pedig békésen kifehéredve maradt.)"
    },

    strasszanna: {
      id: "strasszanna",
      name: "Strasszanna",
      partId: "gephaz",
      partName: "Gépház",
      recommendedFriend: "balint",
      isFinalBoss: false,
      owSprite: "ow_strasszanna.png",
      battleSprite: "battle_strasszanna.png",
      itemSprite: "item_gephaz.png",
      color: "#d97706",
      maxHp: 125,
      atk: 15,
      preBattle: [
        "Strasszanna: Haha, alter geci vagyok. Nem adom ezt a Gépházat",
        "Strasszanna: Ezután beleteszlek az új Storym-ba"
      ],
      beniHint: "Beni: Hmm... Tűzt tűz ellen... Kell a Bálint",
      moves: [
        { name: "Eminem haircut", power: 15, line: "Strasszanna a buzz cut-ját egy fúrónak használva neked indul" },
        { name: "Drámai monológ", power: 19, line: "Strasszanna az alteres meglepődését használta!" }
      ],
      defeatLine: "Strasszanna: Rendben megkaphatod, de ezért kiteszek egy picikét target-olt zenét!",
      pickupLine: "Megszerezted a Gépházat! Már van mibe belerakni a cuccokat!"
    },

    kontroller: {
      id: "kontroller",
      name: "Driftelő Kontroller",
      partId: "alaplap",
      partName: "Alaplap",
      recommendedFriend: "orsi",
      isFinalBoss: false,
      owSprite: "ow_kontroller.png",
      battleSprite: "battle_kontroller.png",
      itemSprite: "item_alaplap.png",
      color: "#db2777",
      maxHp: 120,
      atk: 16,
      preBattle: [
        "Driftelő Kontroller: *Progress detected* Turning drifting on",
        "Beni: Te geci"
      ],
      beniHint: "Beni: Aah, ebben pont Orsi tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Balra Drift", power: 14, line: "A Driftelő Kontroller magától félrerántotta a kamerát!" },
        { name: "Beragadt X gomb", power: 20, line: "A kontroller eszeveszetten spammelte az X gombot!" }
      ],
      defeatLine: "Elbasztad a kontrollered",
      pickupLine: "Megszerezted az Alaplapot!"
    },

    csoport_no: {
      id: "csoport_no",
      name: "Egy csoport nő",
      partId: "ssd",
      partName: "SSD",
      recommendedFriend: "adi",
      isFinalBoss: false,
      owSprite: "ow_csoport_no.png",
      battleSprite: "battle_csoport_no.png",
      itemSprite: "item_ssd.png",
      color: "#059669",
      maxHp: 125,
      atk: 16,
      preBattle: [
        "Egy csoport nő: *Nő hangok*",
        "Beni: Ezért gyűlölöm a nőket! Ide valami profi kell!"
      ],
      beniHint: "Beni: Aah, ebben pont Ádi tudna segíteni! Hívjuk fel!",
      moves: [
        { name: "Kínos szemkontaktus", power: 15, line: "Hát ő sem egy marlon fiú!" },
        { name: "NŐK", power: 19, line: "*Nő hangok!*" }
      ],
      defeatLine: "Egy csoport nő: Ha már nem szophatunk le téged akkor had adjam ezt az SSD!",
      pickupLine: "Megszerezted az SSD-t! Végre valahova lesz hely a kedvenc DJ-hez "
    },

    gonosz_beni: {
      id: "gonosz_beni",
      name: "Gonosz Beni",
      partId: "gpu",
      partName: "Videókártya",
      recommendedFriend: "alex",
      isFinalBoss: true,
      owSprite: "ow_gonosz_beni.png",
      battleSprite: "battle_gonosz_beni.png",
      itemSprite: "item_gpu.png",
      color: "#dc2626",
      maxHp: 170,
      atk: 20,
      lockedLines: (have) => [
        "Gonosz Beni: Haha, szeretem a nőket!",
        `Gonosz Beni: Nem vagy még eléggé alter hozzám! (Jelenleg megvan: ${have}/5)`
      ],
      preBattle: [
        "Gonosz Beni: Szóval hallottam, hogy nem tiszteled a nőket...",
        "Gonosz Beni: Nem hagyhatom, hogy ezek után megkapd a Videókártyát!"
      ],
      beniHint: "Beni: Most valamilyen olyan ember kell aki jobban gyűlöli a nőket nálam... áhh Alex!!",
      moves: [
        { name: "Bejelentkezett az instádba", power: 18, line: "Gonosz Beni rá írt egy 3/10! csajra és double textelt" },
        { name: "L faps", power: 24, line: "Gonosz Beni kiverte az egyik lány osztálytársadra!" }
      ],
      defeatLine: "Gonosz Beni: Neee! Így, hogy fogom legenerálni a feminista filmjeimet a 8k tévémen",
      pickupLine: "MEGSZEREZTED A VIDEÓKÁRTYÁT! Megvan mind a 6 alkatrész!"
    }
  },

  // -------------------------------------------------------
  // 4. FINÁLÉ (PC-építés, robbanás, pendrive!)
  // -------------------------------------------------------
  FINALE_BUILD: [
    "Beni: Ugyan má.. minek ide Bálint vagy Gordon... Kiakarom verni",
    "Beni: Multitaskingmaxxing chad lite over here btw",
    "Beni: Hmm... ahh Bonnie... Ranger..",
    "Beni: Ahh baszki ráment a gépre"
  ],
  FINALE_EXPLOSION: [
    "*BZZZZT — KATT — SZIKRÁK — BÚÚÚÚÚM!!!*",
    "Beni: *köhög* AÚÚÚ! Az egész gép felrobbant!!",
    "Beni: ******"
  ],
  FINALE_PENDRIVE: [
    "Beni: Várjunk csak... mi csillog ott a romok között?!",
    "Beni: Egy sértetlen PENDRIVE! Valami rá van írva...",
    "Beni: Ezek a faszok 3 órát fektettek csak abba, hogy kijelentsék megveszik a sporet nekem."
  ]
};
