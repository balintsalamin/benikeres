// =========================================================
// 8-BITES RETRO HANGOK ÉS ZENE (Web Audio API)
// Nem igényel külön hangfájlokat, minden böngészőben működik!
// =========================================================

const SFX = (() => {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmMode = null;
  let stepIdx = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function noise(duration, vol = 0.12, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  const MELODIES = {
    overworld: {
      tempo: 220,
      notes: [
        523, 0, 659, 784, 659, 0, 587, 0,
        523, 587, 659, 523, 440, 0, 392, 0,
        440, 0, 523, 659, 587, 0, 523, 440,
        392, 440, 523, 587, 523, 0, 0, 0
      ],
      bass: [
        262, 0, 262, 0, 196, 0, 196, 0,
        220, 0, 220, 0, 175, 0, 196, 0,
        175, 0, 175, 0, 196, 0, 196, 0,
        262, 0, 196, 0, 262, 0, 0, 0
      ]
    },
    battle: {
      tempo: 135,
      notes: [
        440, 440, 523, 440, 587, 523, 494, 440,
        392, 392, 494, 392, 523, 494, 440, 392,
        440, 523, 659, 587, 523, 494, 440, 392,
        330, 392, 440, 494, 523, 0, 440, 0
      ],
      bass: [
        220, 110, 220, 110, 220, 110, 220, 110,
        196, 98, 196, 98, 196, 98, 196, 98,
        175, 87, 175, 87, 196, 98, 196, 98,
        165, 82, 165, 82, 220, 110, 220, 0
      ]
    },
    finale: {
      tempo: 260,
      notes: [
        523, 659, 784, 1046, 784, 659, 587, 784,
        659, 523, 440, 523, 587, 659, 523, 0
      ],
      bass: [
        262, 0, 262, 0, 196, 0, 196, 0,
        220, 0, 175, 0, 196, 0, 262, 0
      ]
    }
  };

  function startBGM(mode) {
    if (bgmMode === mode && bgmTimer) return;
    stopBGM();
    bgmMode = mode;
    if (!mode || !MELODIES[mode]) return;
    stepIdx = 0;
    const m = MELODIES[mode];
    bgmTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const n = m.notes[stepIdx % m.notes.length];
      const b = m.bass[stepIdx % m.bass.length];
      if (n > 0) tone(n, m.tempo / 1000 * 0.85, 'square', 0.028);
      if (b > 0) tone(b, m.tempo / 1000 * 0.9, 'triangle', 0.038);
      stepIdx++;
    }, m.tempo);
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmMode = null;
  }

  return {
    unlock() { ensureCtx(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    startBGM,
    stopBGM,
    step() { tone(140, 0.04, 'triangle', 0.035, 0, 90); },
    blip() { tone(580 + Math.random() * 120, 0.03, 'square', 0.035); },
    select() { tone(660, 0.05, 'square', 0.06); tone(880, 0.07, 'square', 0.06, 0.05); },
    cancel() { tone(330, 0.06, 'square', 0.05); tone(220, 0.08, 'square', 0.05, 0.05); },
    door() { tone(260, 0.08, 'triangle', 0.07); tone(390, 0.12, 'triangle', 0.07, 0.08); },
    ring() {
      for (let i = 0; i < 4; i++) {
        tone(950, 0.06, 'square', 0.06, i * 0.14);
        tone(1200, 0.06, 'square', 0.06, i * 0.14 + 0.06);
      }
    },
    hit() { noise(0.12, 0.13); tone(180, 0.12, 'sawtooth', 0.09, 0, 60); },
    superHit() {
      noise(0.18, 0.16);
      tone(320, 0.1, 'sawtooth', 0.1, 0, 90);
      tone(520, 0.14, 'square', 0.09, 0.08, 120);
    },
    special() {
      tone(440, 0.08, 'square', 0.07, 0);
      tone(660, 0.08, 'square', 0.07, 0.08);
      tone(880, 0.15, 'square', 0.08, 0.16);
    },
    heal() {
      tone(523, 0.09, 'triangle', 0.09, 0);
      tone(659, 0.09, 'triangle', 0.09, 0.09);
      tone(784, 0.09, 'triangle', 0.09, 0.18);
      tone(1046, 0.18, 'triangle', 0.09, 0.27);
    },
    miss() { tone(300, 0.12, 'triangle', 0.06, 0, 150); },
    whiten() {
      tone(500, 0.15, 'sine', 0.08, 0, 1200);
      tone(900, 0.35, 'triangle', 0.08, 0.15, 1600);
    },
    item() {
      tone(523, 0.08, 'square', 0.07, 0);
      tone(659, 0.08, 'square', 0.07, 0.08);
      tone(784, 0.08, 'square', 0.07, 0.16);
      tone(1046, 0.24, 'square', 0.08, 0.24);
    },
    victory() {
      const seq = [523, 523, 523, 659, 587, 659, 784, 1046];
      const times = [0, 0.1, 0.2, 0.3, 0.45, 0.55, 0.65, 0.8];
      seq.forEach((f, i) => tone(f, i === seq.length - 1 ? 0.35 : 0.1, 'square', 0.07, times[i]));
    },
    defeat() {
      tone(392, 0.15, 'sawtooth', 0.07, 0);
      tone(349, 0.15, 'sawtooth', 0.07, 0.16);
      tone(311, 0.15, 'sawtooth', 0.07, 0.32);
      tone(261, 0.35, 'sawtooth', 0.07, 0.48);
    },
    explosion() {
      noise(0.95, 0.26, 0);
      tone(120, 0.8, 'sawtooth', 0.18, 0, 24);
      noise(0.6, 0.18, 0.35);
      tone(80, 0.6, 'square', 0.12, 0.25, 20);
    }
  };
})();
