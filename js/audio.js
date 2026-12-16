/* Synthesised sounds plus the device's own speech voice. No audio files. */
window.Sound = (() => {
  let ctx, out, noise;
  const on = { sound: true, voice: true };

  /* iOS only lets audio start inside a user gesture, so this runs on every press. */
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      /* Keep playing when the iPad is in silent mode (Safari 16.4+). */
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      ctx = new AC();
      const limiter = ctx.createDynamicsCompressor();
      out = ctx.createGain();
      out.gain.value = .5;
      out.connect(limiter).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function tone(type, from, to, at, len, vol) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + len + .02);
  }

  const sounds = {
    inflate: () => tone('sine', 220, 660, 0, .8, .25),
    pop() {
      const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), t = ctx.currentTime;
      s.buffer = noise; f.type = 'lowpass'; f.frequency.value = 2600;
      g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
      s.connect(f).connect(g).connect(out); s.start();
      tone('sine', 420, 90, 0, .14, .6);
    },
    chime: () => [523, 659, 784].forEach((f, i) => tone('triangle', f, f, i * .09, .45, .35)),
    cheer() {
      tone('sine', 180, 620, 0, .3, .5);
      [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .22 + i * .1, .5, .35));
    },
    found: () => [440, 587].forEach((f, i) => tone('triangle', f, f, i * .1, .35, .35)),
  };

  function play(name) { if (on.sound && ctx) sounds[name](); }

  function say(text) {
    if (!on.voice || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en'; u.rate = .85; u.pitch = 1.1;
    speechSynthesis.speak(u);
  }

  /* Speech also has to be started once from a tap on iOS. */
  function unlockVoice() {
    if (!on.voice || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  }

  const hush = () => window.speechSynthesis && speechSynthesis.cancel();
  return { on, unlock, unlockVoice, play, say, hush };
})();
