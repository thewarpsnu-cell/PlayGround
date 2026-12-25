// Hollow Harvest — tiny Web Audio chiptune engine (no external audio files).
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freq = (name) => {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  const n = NOTE[m[1]] + (Number(m[2]) + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
};

export class Chiptune {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicTimer = null;
    this.step = 0;
    this.nextTime = 0;
    this.bpm = 96;
    this.stepDur = 60 / this.bpm / 4;
    this.melody = [
      [0, 'D5', 2], [2, 'F5', 2], [4, 'E5', 1], [5, 'D5', 1], [6, 'A4', 2], [8, 'C5', 2], [10, 'D5', 4], [14, 'A4', 2],
      [16, 'D5', 2], [18, 'F5', 2], [20, 'G5', 2], [22, 'F5', 2], [24, 'D5', 4], [28, 'A#4', 2], [30, 'C5', 2],
      [32, 'G4', 2], [34, 'A#4', 2], [36, 'D5', 2], [38, 'C5', 2], [40, 'A#4', 4], [44, 'A4', 2], [46, 'G4', 2],
      [48, 'A4', 2], [50, 'C#5', 2], [52, 'E5', 2], [54, 'C#5', 2], [56, 'A4', 4], [60, 'E5', 2], [62, 'A5', 2]
    ];
    this.chords = [
      ['D3', 'A3', 'D4', 'F4'], ['A#2', 'F3', 'A#3', 'D4'], ['G2', 'D3', 'G3', 'A#3'], ['A2', 'E3', 'A3', 'C#4']
    ];
  }

  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.5 : 0;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.75;
      this.sfxBus.connect(this.master);
    } catch { this.ctx = null; }
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.master) this.master.gain.setTargetAtTime(this.enabled ? 0.5 : 0, this.ctx.currentTime, 0.02);
  }

  tone({ f, to, dur = 0.1, type = 'square', vol = 0.08, when = 0, bus = 'sfx', attack = 0.004 }) {
    if (!this.ctx) return;
    const t0 = (when || this.ctx.currentTime) + 0;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus === 'music' ? this.musicBus : this.sfxBus);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  noise({ dur = 0.12, vol = 0.08, when = 0, filter = 900, bus = 'sfx' }) {
    if (!this.ctx) return;
    const t0 = when || this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(bus === 'music' ? this.musicBus : this.sfxBus);
    src.start(t0);
  }

  sfx(name) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'select': this.tone({ f: 520, to: 700, dur: 0.06, vol: 0.045 }); break;
      case 'ui': this.tone({ f: 440, to: 560, dur: 0.05, vol: 0.04, type: 'triangle' }); break;
      case 'till':
        this.noise({ dur: 0.1, vol: 0.15, filter: 700 });
        this.tone({ f: 150, to: 70, dur: 0.11, vol: 0.11, type: 'triangle' }); break;
      case 'plant': this.tone({ f: 330, to: 430, dur: 0.07, vol: 0.07 }); this.tone({ f: 660, dur: 0.06, vol: 0.045, when: t + 0.06 }); break;
      case 'water':
        this.noise({ dur: 0.22, vol: 0.07, filter: 1800 });
        this.tone({ f: 560, to: 920, dur: 0.14, vol: 0.05, type: 'sine' });
        this.tone({ f: 880, to: 1320, dur: 0.1, vol: 0.035, type: 'sine', when: t + 0.09 }); break;
      case 'harvest':
        [660, 880, 990, 1320].forEach((f, i) => this.tone({ f, dur: 0.1, vol: 0.06, when: t + i * 0.06, type: i % 2 ? 'square' : 'triangle' })); break;
      case 'coin':
        this.tone({ f: 1320, dur: 0.07, vol: 0.055 }); this.tone({ f: 1760, dur: 0.12, vol: 0.055, when: t + 0.07 }); break;
      case 'buy': this.tone({ f: 880, dur: 0.06, vol: 0.05 }); this.tone({ f: 1320, dur: 0.1, vol: 0.05, when: t + 0.06 }); break;
      case 'error': this.tone({ f: 170, to: 110, dur: 0.16, vol: 0.075 }); break;
      case 'sleep':
        ['A4', 'F4', 'D4', 'A3', 'D3'].forEach((n, i) => this.tone({ f: freq(n), dur: 0.32, vol: 0.07, when: t + i * 0.17, type: 'triangle' })); break;
      case 'grow': this.tone({ f: 784, dur: 0.08, vol: 0.04, type: 'triangle' }); this.tone({ f: 1175, dur: 0.12, vol: 0.04, type: 'triangle', when: t + 0.08 }); break;
      case 'win':
        ['D5', 'F5', 'A5', 'D6', 'A5', 'D6', 'F6', 'D6'].forEach((n, i) => {
          this.tone({ f: freq(n), dur: i === 7 ? 0.5 : 0.16, vol: 0.075, when: t + i * 0.13, type: 'square' });
          this.tone({ f: freq(n) / 2, dur: 0.2, vol: 0.06, when: t + i * 0.13, type: 'triangle' });
        }); break;
      case 'poof': this.noise({ dur: 0.2, vol: 0.06, filter: 1200 }); break;
      default: break;
    }
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    this.nextTime = this.ctx.currentTime + 0.08;
    this.musicTimer = setInterval(() => this.scheduleMusic(), 40);
  }

  scheduleMusic() {
    if (!this.ctx) return;
    while (this.nextTime < this.ctx.currentTime + 0.18) {
      this.scheduleStep(this.step % 64, this.nextTime);
      this.step++; this.nextTime += this.stepDur;
    }
  }

  scheduleStep(step, when) {
    const bar = Math.floor(step / 16), s = step % 16, chord = this.chords[bar];
    // bass on eighths with a skip
    if (s % 2 === 0) {
      const root = chord[0];
      const f = freq(root) * (s === 6 || s === 14 ? 2 : 1);
      this.tone({ f, dur: this.stepDur * 1.7, type: 'triangle', vol: 0.11, when, bus: 'music' });
    }
    // sparse soft arpeggio on off-beats
    if (s % 4 === 2) {
      const note = chord[1 + ((step / 4 | 0) % 3)];
      this.tone({ f: freq(note), dur: this.stepDur * 0.7, type: 'square', vol: 0.016, when, bus: 'music' });
    }
    // a tiny vinyl-like tick each quarter for rhythm
    if (s % 4 === 0) this.noise({ dur: 0.025, vol: 0.016, filter: 3800, when, bus: 'music' });
    // melody
    for (const [ms, name, durSteps] of this.melody) {
      if (ms !== step) continue;
      const f = freq(name);
      this.tone({ f, dur: this.stepDur * durSteps * 0.82, type: 'square', vol: 0.034, when, bus: 'music' });
      this.tone({ f: f * 0.5, dur: this.stepDur * durSteps * 0.7, type: 'triangle', vol: 0.03, when, bus: 'music' });
    }
  }
}
