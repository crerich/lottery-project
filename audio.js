/* NOVA Draw · 纯 Web Audio 合成音效引擎（无外部音频文件） */
(function () {
  'use strict';

  const clamp = function (value, min, max) {
    return Math.max(min, Math.min(max, value));
  };

  class NovaSoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.dry = null;
      this.wet = null;
      this.convolver = null;
      this.noiseBuf = null;
      this.enabled = true;
      this.volume = 0.7;
      this.ambientOn = false;
      this.ambientPad = null;
      this.ambientTimer = null;
      this.lastTick = 0;
    }

    /* ---------- 基础节点 ---------- */

    setup() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;

      const ctx = new AC();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 20;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.25;

      master.connect(compressor);
      compressor.connect(ctx.destination);
      this.master = master;

      const dry = ctx.createGain();
      dry.gain.value = 0.94;
      dry.connect(master);
      this.dry = dry;

      this.noiseBuf = this.makeNoiseBuffer(ctx, 2);

      const convolver = ctx.createConvolver();
      convolver.buffer = this.makeImpulse(ctx, 2.6, 2.8);
      const wet = ctx.createGain();
      wet.gain.value = 0.32;
      convolver.connect(wet);
      wet.connect(master);
      this.convolver = convolver;
      this.wet = wet;

      this.applyVolume();
      return ctx;
    }

    makeNoiseBuffer(ctx, seconds) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    makeImpulse(ctx, seconds, decay) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
      const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < length; i += 1) {
          const t = i / length;
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (1 - t * 0.35);
        }
      }
      return buffer;
    }

    applyVolume() {
      if (!this.ctx || !this.master) return;
      const now = this.ctx.currentTime;
      const v = clamp(Number(this.volume) || 0, 0, 1);
      const target = this.enabled ? 0.72 * Math.pow(v, 1.45) : 0.0001;
      try {
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(target, now, 0.03);
      } catch (error) {
        this.master.gain.value = target;
      }
    }

    async unlock() {
      if (!this.enabled) return false;
      const ctx = this.setup();
      if (!ctx) return false;
      try {
        if (ctx.state !== 'running') await ctx.resume();
      } catch (error) {
        /* 浏览器拒绝自动播放时保持静默，等待下一次用户手势。 */
      }
      if (ctx.state === 'running' && this.ambientOn) this.startAmbient();
      return ctx.state === 'running';
    }

    _ready() {
      return !!(this.enabled && this.ctx && this.ctx.state === 'running');
    }

    _actionCtx() {
      if (!this.enabled) return null;
      const ctx = this.setup();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        try { ctx.resume().catch(function () {}); } catch (error) { /* ignore */ }
      }
      return ctx;
    }

    /* ---------- 声音积木 ---------- */

    _tone(freq, options) {
      const opts = options || {};
      const type = opts.type || 'sine';
      const dur = opts.dur || 0.3;
      const vol = Math.max(0.0002, opts.vol || 0.05);
      const attack = opts.attack || 0.006;
      const reverb = opts.reverb == null ? 0.2 : opts.reverb;
      const endFreq = opts.endFreq || null;

      const ctx = this._actionCtx();
      if (!ctx) return;
      const when = opts.when == null ? ctx.currentTime : opts.when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), when);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), when + dur);
      }

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(vol, when + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      gain.gain.setValueAtTime(0, when + dur + 0.02);

      osc.connect(gain);
      gain.connect(this.dry);
      if (reverb > 0) {
        const send = ctx.createGain();
        send.gain.value = reverb;
        gain.connect(send);
        send.connect(this.convolver);
      }
      osc.start(when);
      osc.stop(when + dur + 0.08);
    }

    _noise(options) {
      const opts = options || {};
      const ctx = this._actionCtx();
      if (!ctx) return;
      const dur = opts.dur || 0.3;
      const vol = Math.max(0.0002, opts.vol || 0.04);
      const when = opts.when == null ? ctx.currentTime : opts.when;
      const type = opts.type || 'bandpass';
      const freq = opts.freq || 1200;
      const freqEnd = opts.freqEnd || null;
      const q = opts.q == null ? 1 : opts.q;
      const attack = opts.attack || 0.01;
      const reverb = opts.reverb == null ? 0.25 : opts.reverb;

      if (!this.noiseBuf) this.noiseBuf = this.makeNoiseBuffer(ctx, 2);
      const src = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      src.buffer = this.noiseBuf;
      src.loop = true;
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(freq, when);
      if (freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), when + dur);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(vol, when + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.dry);
      if (reverb > 0) {
        const send = ctx.createGain();
        send.gain.value = reverb;
        gain.connect(send);
        send.connect(this.convolver);
      }
      src.start(when, Math.random() * 0.9);
      src.stop(when + dur + 0.08);
    }

    _bell(freq, when, vol, dur) {
      const length = dur || 1.8;
      this._tone(freq, { type: 'sine', dur: length, vol: vol, when: when, attack: 0.005, reverb: 0.5 });
      this._tone(freq * 2.003, { type: 'sine', dur: length * 0.55, vol: vol * 0.22, when: when, attack: 0.003, reverb: 0.36 });
      this._tone(freq * 0.5, { type: 'triangle', dur: length * 1.12, vol: vol * 0.28, when: when, attack: 0.012, reverb: 0.3 });
    }

    /* ---------- 公共音效 ---------- */

    click() {
      if (!this._ready()) return;
      try {
        const now = this.ctx.currentTime;
        this._tone(760, { type: 'sine', dur: 0.07, vol: 0.034, when: now, attack: 0.002, endFreq: 1040, reverb: 0.12 });
      } catch (error) { /* ignore */ }
    }

    tick() {
      if (!this._ready()) return;
      try {
        const now = this.ctx.currentTime;
        if (now - this.lastTick < 0.055) return;
        this.lastTick = now;
        const f = 1150 + Math.random() * 470;
        this._tone(f, { type: 'triangle', dur: 0.052, vol: 0.023, when: now, attack: 0.002, endFreq: f * 0.86, reverb: 0.08 });
        this._tone(f * 0.5, { type: 'sine', dur: 0.034, vol: 0.011, when: now, attack: 0.001, reverb: 0 });
      } catch (error) { /* ignore */ }
    }

    start() {
      if (!this.enabled) return;
      try {
        const ctx = this._actionCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.012;
        this._noise({ dur: 0.86, vol: 0.105, type: 'bandpass', freq: 300, freqEnd: 4200, q: 1.1, when: now, attack: 0.08, reverb: 0.34 });
        this._tone(92, { type: 'sine', dur: 0.72, vol: 0.2, when: now, endFreq: 46, attack: 0.012, reverb: 0.15 });
        this._tone(184, { type: 'triangle', dur: 0.42, vol: 0.065, when: now, endFreq: 112, attack: 0.012, reverb: 0.2 });
        this._bell(440, now + 0.04, 0.043, 1.25);
        this._bell(659.25, now + 0.17, 0.038, 1.45);
      } catch (error) { /* ignore */ }
    }

    reveal(count, intensity) {
      if (!this.enabled) return;
      try {
        const ctx = this._actionCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.02;
        const level = Number(intensity) || 0;
        const steps = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0, 2349.32];
        const notes = level >= 2 ? 7 : level >= 1 ? 6 : 5;

        for (let i = 0; i < notes; i += 1) {
          this._bell(steps[i], now + i * 0.085, 0.083 - i * 0.004, 1.9);
        }
        this._tone(146.83, { type: 'triangle', dur: 2.1, vol: 0.105, when: now, attack: 0.02, reverb: 0.25 });

        if (level >= 1) {
          this._tone(73.42, { type: 'sine', dur: 2.8, vol: 0.15, when: now, attack: 0.025, reverb: 0.25 });
          this._bell(293.66, now + 0.12, 0.057, 2.6);
        }
        if (level >= 2) {
          this._noise({ dur: 0.85, vol: 0.065, type: 'bandpass', freq: 500, freqEnd: 5200, q: 1.2, when: now + 0.1, attack: 0.15, reverb: 0.4 });
          this._bell(369.99, now + 0.25, 0.05, 2.8);
        }
        if (count >= 10) this._bell(293.66, now + 0.44, 0.04, 2.4);

        this._noise({ dur: 0.62, vol: 0.021, type: 'highpass', freq: 5200, when: now + 0.28, attack: 0.05, reverb: 0.42 });
        const sparkles = [1174.66, 1760.0, 2349.32];
        for (let j = 0; j < sparkles.length; j += 1) {
          this._bell(sparkles[j], now + 0.58 + j * 0.11, 0.022, 1.5);
        }
      } catch (error) { /* ignore */ }
    }

    finale() {
      if (!this.enabled) return;
      try {
        const ctx = this._actionCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.03;

        this._tone(73.42, { type: 'triangle', dur: 3.5, vol: 0.16, when: now, attack: 0.06, reverb: 0.3 });
        this._tone(146.83, { type: 'sine', dur: 3.0, vol: 0.11, when: now, attack: 0.05, reverb: 0.28 });
        const pad = [293.66, 369.99, 440.0, 587.33];
        for (let p = 0; p < pad.length; p += 1) {
          this._tone(pad[p], { type: 'triangle', dur: 2.6, vol: 0.035, when: now + p * 0.03, attack: 0.2, reverb: 0.35 });
        }

        const arp = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0, 2349.32, 1760.0, 2349.32, 2959.96];
        for (let i = 0; i < arp.length; i += 1) {
          this._bell(arp[i], now + i * 0.115, 0.07 - i * 0.002, 1.9);
        }
        this._noise({ dur: 1.1, vol: 0.075, type: 'bandpass', freq: 350, freqEnd: 5200, q: 1.1, when: now, attack: 0.2, reverb: 0.4 });
        this._bell(293.66, now + 0.58, 0.055, 2.8);

        const stars = [1174.66, 1760.0, 2349.32, 2959.96, 3520.0];
        for (let j = 0; j < stars.length; j += 1) {
          this._bell(stars[j], now + 1.25 + j * 0.1, 0.02, 1.6);
        }
      } catch (error) { /* ignore */ }
    }

    undo() {
      if (!this.enabled) return;
      try {
        const ctx = this._actionCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.01;
        this._tone(720, { type: 'triangle', dur: 0.13, vol: 0.045, when: now, endFreq: 480, attack: 0.004, reverb: 0.2 });
        this._tone(520, { type: 'triangle', dur: 0.18, vol: 0.035, when: now + 0.1, endFreq: 330, attack: 0.004, reverb: 0.2 });
      } catch (error) { /* ignore */ }
    }

    error() {
      if (!this.enabled) return;
      try {
        const ctx = this._actionCtx();
        if (!ctx) return;
        const now = ctx.currentTime + 0.01;
        this._tone(170, { type: 'triangle', dur: 0.11, vol: 0.06, when: now, endFreq: 150, attack: 0.004, reverb: 0.08 });
        this._tone(150, { type: 'triangle', dur: 0.14, vol: 0.05, when: now + 0.13, endFreq: 125, attack: 0.004, reverb: 0.08 });
      } catch (error) { /* ignore */ }
    }

    /* ---------- 氛围配乐 ---------- */

    startAmbient() {
      if (!this.enabled || this.ambientTimer || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const ctx = this.ctx;
        const now = ctx.currentTime;

        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.0001, now);
        bus.gain.exponentialRampToValueAtTime(0.14, now + 2.6);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        filter.Q.value = 0.7;
        filter.connect(bus);
        bus.connect(this.dry);

        const send = ctx.createGain();
        send.gain.value = 0.4;
        bus.connect(send);
        send.connect(this.convolver);

        const freqs = [73.42, 110.0, 146.83, 174.61, 220.0];
        const vols = [0.22, 0.16, 0.12, 0.08, 0.045];
        const nodes = [];
        for (let i = 0; i < freqs.length; i += 1) {
          const osc = ctx.createOscillator();
          osc.type = i === 1 ? 'triangle' : 'sine';
          osc.frequency.value = freqs[i];
          osc.detune.value = (i - 2) * 4;
          const gain = ctx.createGain();
          gain.gain.value = vols[i];
          osc.connect(gain);
          gain.connect(filter);
          osc.start(now);
          nodes.push(osc);
        }

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.055;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 130;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start(now);
        nodes.push(lfo);

        this.ambientPad = { bus: bus, nodes: nodes };

        const pattern = [293.66, 440.0, 349.23, 523.25, 659.25, 523.25, 440.0, 392.0];
        let step = 0;
        const self = this;
        const playSoft = function () {
          if (!self.enabled || !self.ambientOn || !self.ctx || self.ctx.state !== 'running') return;
          try {
            self._bell(pattern[step % pattern.length], self.ctx.currentTime + 0.03, 0.021, 2.6);
          } catch (error) { /* ignore */ }
          step += 1;
        };

        playSoft();
        this.ambientTimer = setInterval(playSoft, 2000);
      } catch (error) {
        this.stopAmbient();
      }
    }

    stopAmbient() {
      if (this.ambientTimer) {
        clearInterval(this.ambientTimer);
        this.ambientTimer = null;
      }
      if (!this.ambientPad || !this.ctx) {
        this.ambientPad = null;
        return;
      }
      const pad = this.ambientPad;
      this.ambientPad = null;
      const now = this.ctx.currentTime;
      try {
        pad.bus.gain.cancelScheduledValues(now);
        pad.bus.gain.setTargetAtTime(0.0001, now, 0.18);
      } catch (error) { /* ignore */ }
      for (let i = 0; i < pad.nodes.length; i += 1) {
        try { pad.nodes[i].stop(now + 1.3); } catch (error) { /* ignore */ }
      }
      setTimeout(function () {
        try { pad.bus.disconnect(); } catch (error) { /* ignore */ }
      }, 1800);
    }

    /* ---------- 外部设置 ---------- */

    setEnabled(on) {
      this.enabled = !!on;
      this.applyVolume();
      if (this.enabled) {
        this.unlock().catch(function () {});
      } else {
        this.stopAmbient();
      }
    }

    setVolume(value) {
      this.volume = clamp(Number(value) || 0, 0, 1);
      this.applyVolume();
    }

    setAmbient(on) {
      this.ambientOn = !!on;
      if (this.ambientOn) {
        const self = this;
        this.unlock().then(function () {
          if (self.ambientOn) self.startAmbient();
        }).catch(function () {});
      } else {
        this.stopAmbient();
      }
    }
  }

  window.NovaSoundEngine = NovaSoundEngine;
})();
