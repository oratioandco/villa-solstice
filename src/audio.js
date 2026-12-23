// Audio engine: generative score stems, step/tear effects, and per-line voice playback. No voice MP3s ship yet, so every line falls back to synthesized tones.

import { DIALOGUE } from "./story.js";

export const AudioEngine = class {
  ctx;
  master;
  stems = [];
  noise;
  muted = false;
  clip;
  beat = 0;
  phase = 0;
  start() {
    if (this.ctx) {
      this.ctx.resume();
      return;
    }
    let e = (this.ctx = new AudioContext());
    ((this.master = e.createGain()),
      this.master.connect(e.destination),
      (this.master.gain.value = this.muted ? 0 : 0.65));
    for (let t = 0; t < 4; t++) {
      let n = e.createGain();
      ((n.gain.value = +!t), n.connect(this.master), this.stems.push(n));
    }
    this.noise = e.createBuffer(1, e.sampleRate * 3, e.sampleRate);
    let t = this.noise.getChannelData(0);
    for (let e = 0; e < t.length; e++) t[e] = Math.random() * 2 - 1;
    setInterval(() => this.tick(), 178);
  }
  toggle() {
    ((this.muted = !this.muted),
      this.ctx &&
        this.master.gain.setTargetAtTime(
          this.muted ? 0 : 0.65,
          this.ctx.currentTime,
          0.025,
        ));
  }
  tone(e, t, n, r = `sine`, i = -1, a = 0, o = 0.012) {
    if (!this.ctx) return;
    let s = this.ctx,
      c = s.createOscillator(),
      l = s.createGain(),
      u = s.currentTime + a;
    ((c.type = r),
      (c.frequency.value = e),
      c.connect(l),
      l.connect(this.stems[i] ?? this.master),
      l.gain.setValueAtTime(0, u),
      l.gain.linearRampToValueAtTime(n, u + o),
      l.gain.exponentialRampToValueAtTime(1e-4, u + t),
      c.start(u),
      c.stop(u + t));
  }
  hiss(e, t, n, r = 0, i = -1) {
    let a = this.ctx,
      o = a.createBufferSource(),
      s = a.createGain(),
      c = a.createBiquadFilter(),
      l = a.currentTime + r;
    ((o.buffer = this.noise),
      o.connect(c),
      (c.frequency.value = e),
      c.connect(s),
      s.connect(this.stems[i] ?? this.master),
      s.gain.setValueAtTime(0, l),
      s.gain.linearRampToValueAtTime(n, l + t * 0.15),
      s.gain.linearRampToValueAtTime(0, l + t),
      o.start(l),
      o.stop(l + t));
  }
  tick() {
    let e = this.ctx;
    if (e.state !== `running`) return;
    let t = this.beat++,
      n = [
        [147, 185, 220, 277],
        [123, 147, 185, 220],
        [98, 147, 185, 220],
        [110, 139, 165, 247],
      ][(t >> 4) % 4];
    if (
      (this.stems.forEach((t, n) =>
        t.gain.setTargetAtTime(
          +(n === 0 ? this.phase === 0 : this.phase >= n),
          e.currentTime,
          0.26,
        ),
      ),
      t % 8 == 0 &&
        (this.hiss(550, 2.95, 0.09, 0, 0),
        n.forEach((e, t) => {
          (this.tone(e * 2, 2.4, 0.066, `sine`, 0, t * 0.05),
            this.tone(e, 2.7, 0.06, `triangle`, 1, 0, 0.4));
        })),
      !this.phase)
    )
      return;
    let r = n[[0, 1, 2, 3, 1, 2, 3, 2][t % 8]];
    if (
      (this.tone(r * 2, 0.53, 0.048, `triangle`, 1),
      t % 2 == 0 && this.tone(n[0] / 2, 0.34, 0.19, `triangle`, 2),
      t % 4 == 2 && this.hiss(4800, 0.14, 0.065, 0, 2),
      t % 4 == 0)
    )
      for (let e of [r * 3, r * 3 + 2])
        this.tone(e, 1.3, 0.048, `triangle`, 3, 0, 0.1);
  }
  fx = (e) => {
    if (this.ctx) {
      if (e === `step`) this.hiss(900, 0.06, 0.105);
      else {
        let e = this.ctx.currentTime;
        (this.master.gain.cancelScheduledValues(e),
          this.master.gain.setValueAtTime(0, e),
          this.master.gain.setValueAtTime(this.muted ? 0 : 0.65, e + 0.045),
          this.hiss(6800, 0.24, 0.19, 0.045));
        for (let e = 0; e < 9; e++)
          this.tone(173 + e * 17, 0.09, 0.026, `triangle`, -1, 0.07 + e * 0.03);
        [147, 220, 294, 370, 349, 440, 523].forEach((e, t) =>
          this.tone(e, 2, 0.083, `triangle`, -1, t < 4 ? 0.045 : 0.24),
        );
      }
    }
  };
  interrupt() {
    let e = this.clip;
    if (e) {
      this.clip = void 0;
      let t = setInterval(() => {
        ((e.volume = Math.max(0, e.volume - 0.25)),
          e.volume || (e.pause(), clearInterval(t)));
      }, 10);
    }
  }
  say(e) {
    this.interrupt();
    let t = DIALOGUE.find((t) => t.lineId === e);
    if (!this.ctx) return t;
    let n = (this.clip = new Audio()),
      r = this.ctx,
      i = r.createGain();
    (r.createMediaElementSource(n).connect(i), i.connect(this.master));
    let a = Object.assign({});
    return (
      `/public` + t.audioUrl in a
        ? ((n.src = t.audioUrl), n.play().catch(() => this.cadence(n, e)))
        : this.cadence(n, e),
      t
    );
  }
  cadence(e, t) {
    let n = t.startsWith(`val`) ? 220 : 147;
    [1, 1.25, 1.5, 1.125, 1].forEach((t, r) =>
      setTimeout(() => {
        e === this.clip && this.tone(n * t, 0.25, 0.085, `triangle`);
      }, r * 124),
    );
  }
};
