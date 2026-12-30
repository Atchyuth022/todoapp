// A small flute synthesiser on the Web Audio API: a few harmonics, breath noise and vibrato.
const Sound = (() => {
  let ctx, out, noise, volume = .7, voices = new Set();

  function wake() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain();
      out.gain.value = volume;
      const limiter = ctx.createDynamicsCompressor();
      out.connect(limiter).connect(ctx.destination);

      // A short, decaying burst of noise stands in for the sound of a room.
      const room = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * 1.4, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = tail.getChannelData(c);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      }
      room.buffer = tail;
      const wet = ctx.createGain();
      wet.gain.value = .16;
      out.connect(room).connect(wet).connect(limiter);

      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const n = noise.getChannelData(0);
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }

  // Starts a note and returns a voice; call stop(time) to release it.
  function start(id, at) {
    wake();
    at = Math.max(at ?? 0, ctx.currentTime);
    const { midi } = NOTE[id], f = 440 * 2 ** ((midi - 69) / 12);
    const bright = Math.max(.35, 1 - (midi - 60) / 40); // low notes carry more overtones

    const osc = ctx.createOscillator();
    osc.setPeriodicWave(ctx.createPeriodicWave(
      new Float32Array(6), new Float32Array([0, 1, .42 * bright, .2 * bright, .07 * bright, .03 * bright])));
    osc.frequency.setValueAtTime(f * .985, at); // the pitch settles upwards as the note speaks
    osc.frequency.exponentialRampToValueAtTime(f, at + .07);

    const tone = ctx.createGain(); // vibrato moves this level around 1
    const lfo = ctx.createOscillator(), wobble = ctx.createGain(), bend = ctx.createGain();
    lfo.frequency.value = 5.1;
    for (const [g, depth] of [[wobble, .13], [bend, f * .0032]]) {
      g.gain.setValueAtTime(0, at + .28);
      g.gain.linearRampToValueAtTime(depth, at + .8);
      lfo.connect(g);
    }
    wobble.connect(tone.gain);
    bend.connect(osc.frequency);

    const breath = ctx.createBufferSource(), band = ctx.createBiquadFilter(), air = ctx.createGain();
    breath.buffer = noise;
    breath.loop = true;
    band.type = 'bandpass';
    band.frequency.value = Math.min(f * 2, 5000);
    band.Q.value = 1.2;
    air.gain.setValueAtTime(.16, at);
    air.gain.exponentialRampToValueAtTime(.035, at + .14);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(.42, at + .055);
    env.gain.linearRampToValueAtTime(.36, at + .2);

    osc.connect(tone).connect(env);
    breath.connect(band).connect(air).connect(env);
    env.connect(out);
    for (const s of [osc, lfo, breath]) s.start(at);

    const voice = {
      at, ended: false,
      stop(t) {
        if (voice.ended) return;
        voice.ended = true;
        t = Math.max(t ?? 0, ctx.currentTime, at + .06);
        env.gain.cancelScheduledValues(t);
        env.gain.setTargetAtTime(0, t, .035);
        for (const s of [osc, lfo, breath]) s.stop(t + .3);
      },
      cut() { // silences the note at once, even one that has not started
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setTargetAtTime(0, t, .015);
        for (const s of [osc, lfo, breath]) s.stop(t + .12);
      },
    };
    voices.add(voice);
    osc.onended = () => { voices.delete(voice); env.disconnect(); };
    return voice;
  }

  function play(id, at, seconds) {
    const v = start(id, at);
    v.stop(v.at + seconds);
    return v;
  }

  function click(at, strong) {
    wake();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = strong ? 1900 : 1350;
    g.gain.setValueAtTime(.28, at);
    g.gain.exponentialRampToValueAtTime(.001, at + .05);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + .06);
  }

  return {
    wake, start, play, click,
    now: () => (ctx ? ctx.currentTime : 0),
    silence: () => voices.forEach(v => v.cut()),
    setVolume(v) { volume = v; if (out) out.gain.setTargetAtTime(v, ctx.currentTime, .02); },
  };
})();
