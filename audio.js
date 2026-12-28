/* ROAST ROYALE sound. Everything is synthesized. Exposes window.GameAudio. */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, sfxBus = null, musicBus = null, noiseBuf = null;
  var soundOn = read('rr-sound'), musicOn = read('rr-music');
  var mood = null, step = 0, nextAt = 0, timer = null;

  function read(key) {
    try { return localStorage.getItem(key) !== 'off'; } catch (e) { return true; }
  }
  function save(key, on) {
    try { localStorage.setItem(key, on ? 'on' : 'off'); } catch (e) { /* private mode */ }
  }

  function ensure() {
    if (ctx || !AC) return !!ctx;
    try {
      ctx = new AC();
      var squash = ctx.createDynamicsCompressor();
      squash.connect(ctx.destination);
      sfxBus = ctx.createGain();
      musicBus = ctx.createGain();
      sfxBus.gain.value = soundOn ? 0.8 : 0;
      musicBus.gain.value = musicOn ? 0.22 : 0;
      sfxBus.connect(squash);
      musicBus.connect(squash);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
    return !!ctx;
  }

  // Browsers only allow audio after a gesture, so the page calls this on clicks and keys.
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    if (mood && !timer) startMusic();
  }

  function ready() { return ctx && ctx.state === 'running'; }

  function tone(bus, o) {
    var t = o.at, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'triangle';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.v || 0.3, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    osc.connect(g);
    g.connect(bus);
    osc.start(t);
    osc.stop(t + o.d + 0.03);
  }

  function noise(bus, o) {
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = o.filter || 'bandpass';
    f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f, o.at);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, o.at + o.d);
    g.gain.setValueAtTime(o.v || 0.3, o.at);
    g.gain.exponentialRampToValueAtTime(0.0001, o.at + o.d);
    src.connect(f);
    f.connect(g);
    g.connect(bus);
    src.start(o.at, Math.random() * 0.4);
    src.stop(o.at + o.d + 0.03);
  }

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  function sfx(fn) {
    return function () {
      if (!soundOn || !ready()) return;
      try { fn(ctx.currentTime + 0.01); } catch (e) { /* never break the game over a sound */ }
    };
  }
  function notes(t, list, gap, d, type, v) {
    list.forEach(function (n, i) {
      tone(sfxBus, { at: t + i * gap, f: hz(n), d: d, type: type, v: v });
    });
  }

  var join = sfx(function (t) { notes(t, [67, 72, 79], 0.07, 0.18, 'triangle', 0.35); });
  var tick = sfx(function (t) { tone(sfxBus, { at: t, f: 1150, to: 850, d: 0.05, type: 'square', v: 0.12 }); });
  var lock = sfx(function (t) {
    tone(sfxBus, { at: t, f: 190, to: 95, d: 0.13, type: 'square', v: 0.25 });
    tone(sfxBus, { at: t + 0.06, f: 720, d: 0.09, v: 0.25 });
  });
  var correct = sfx(function (t) { notes(t, [72, 76, 79, 84], 0.075, 0.28, 'triangle', 0.35); });
  var wrong = sfx(function (t) {
    tone(sfxBus, { at: t, f: 200, to: 145, d: 0.24, type: 'sawtooth', v: 0.2 });
    tone(sfxBus, { at: t + 0.24, f: 150, to: 82, d: 0.45, type: 'sawtooth', v: 0.2 });
  });
  // Rimshot, then a sizzle.
  var roast = sfx(function (t) {
    [0, 0.13].forEach(function (o) {
      tone(sfxBus, { at: t + o, f: 235, to: 120, d: 0.12, v: 0.5 });
      noise(sfxBus, { at: t + o, f: 1900, d: 0.09, v: 0.35 });
    });
    noise(sfxBus, { at: t + 0.32, f: 7000, filter: 'highpass', d: 0.85, v: 0.28 });
  });
  // Slide whistle up, then a honk.
  var meme = sfx(function (t) {
    tone(sfxBus, { at: t, f: 420, to: 1500, d: 0.32, type: 'sine', v: 0.3 });
    tone(sfxBus, { at: t + 0.36, f: 330, to: 300, d: 0.12, type: 'sawtooth', v: 0.22 });
    tone(sfxBus, { at: t + 0.5, f: 330, to: 215, d: 0.3, type: 'sawtooth', v: 0.22 });
  });
  var finalRound = sfx(function (t) {
    [0, 0.28, 0.56].forEach(function (o) { tone(sfxBus, { at: t + o, f: 98, to: 60, d: 0.26, v: 0.7 }); });
    [48, 55, 60, 63].forEach(function (n) { tone(sfxBus, { at: t + 0.84, f: hz(n), d: 1.4, type: 'sawtooth', v: 0.12 }); });
    noise(sfxBus, { at: t + 0.84, f: 5000, filter: 'highpass', d: 1.2, v: 0.2 });
  });
  var fanfare = sfx(function (t) {
    [[67, 0], [67, 0.14], [67, 0.28], [72, 0.42], [68, 0.78], [70, 1.02], [72, 1.26], [70, 1.44], [72, 1.56]].forEach(function (n, i, all) {
      var d = i === all.length - 1 ? 1.3 : 0.24;
      [0, 4, 7].forEach(function (h) {
        tone(sfxBus, { at: t + n[1], f: hz(n[0] + h), d: d, type: 'sawtooth', v: 0.1 });
      });
    });
    noise(sfxBus, { at: t + 1.56, f: 6000, filter: 'highpass', d: 1.4, v: 0.25 });
  });
  var countdown = sfx(function (t) { tone(sfxBus, { at: t, f: 523, d: 0.18, type: 'square', v: 0.16 }); });
  var go = sfx(function (t) { tone(sfxBus, { at: t, f: 1046, d: 0.4, type: 'square', v: 0.16 }); });

  // Small step sequencer. Each mood is a bass line, a lead line and a tempo.
  var moods = {
    lobby: { bpm: 112, bass: [36, 0, 43, 0, 36, 0, 46, 43, 41, 0, 48, 0, 41, 0, 45, 43],
      lead: [0, 0, 64, 0, 67, 0, 0, 70, 0, 0, 69, 0, 65, 0, 0, 0] },
    question: { bpm: 126, bass: [33, 33, 0, 33, 0, 33, 36, 0, 33, 33, 0, 33, 0, 38, 36, 35],
      lead: [57, 0, 0, 0, 60, 0, 0, 0, 57, 0, 0, 0, 63, 0, 62, 0] },
    final: { bpm: 142, bass: [31, 31, 31, 0, 31, 31, 34, 0, 31, 31, 31, 0, 36, 0, 37, 0],
      lead: [55, 0, 58, 0, 61, 0, 58, 0, 55, 0, 58, 0, 62, 0, 61, 0] }
  };

  function schedule() {
    var m = moods[mood];
    if (!m || !ready()) return;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.3) {
      if (musicOn) {
        var i = step % 16;
        if (m.bass[i]) tone(musicBus, { at: nextAt, f: hz(m.bass[i]), d: 0.2, type: 'sawtooth', v: 0.42 });
        if (m.lead[i]) tone(musicBus, { at: nextAt, f: hz(m.lead[i]), d: 0.16, type: 'square', v: 0.16 });
        if (i % 8 === 0) tone(musicBus, { at: nextAt, f: 130, to: 45, d: 0.16, type: 'sine', v: 0.9 });
        if (i % 8 === 4) noise(musicBus, { at: nextAt, f: 1800, d: 0.11, v: 0.4 });
        if (i % 2 === 0) noise(musicBus, { at: nextAt, f: 8000, filter: 'highpass', d: 0.04, v: 0.2 });
      }
      step++;
      nextAt += 60 / m.bpm / 4 * (step % 2 ? 1.12 : 0.88);
    }
  }
  function startMusic() {
    if (timer || !ctx) return;
    timer = setInterval(schedule, 80);
  }
  function music(name) {
    if (name === mood) return;
    mood = moods[name] ? name : null;
    step = 0;
    if (!mood) { clearInterval(timer); timer = null; } else startMusic();
  }

  function fade(bus, value) {
    if (bus) bus.gain.setTargetAtTime(value, ctx.currentTime, 0.03);
  }
  function setSound(on) {
    soundOn = !!on;
    save('rr-sound', soundOn);
    unlock();
    fade(sfxBus, soundOn ? 0.8 : 0);
    return soundOn;
  }
  function setMusic(on) {
    musicOn = !!on;
    save('rr-music', musicOn);
    unlock();
    fade(musicBus, musicOn ? 0.22 : 0);
    return musicOn;
  }

  window.GameAudio = {
    unlock: unlock,
    join: join, tick: tick, lock: lock, correct: correct, wrong: wrong,
    roast: roast, meme: meme, final: finalRound, fanfare: fanfare,
    countdown: countdown, go: go,
    music: music,
    toggleSound: function () { return setSound(!soundOn); },
    toggleMusic: function () { return setMusic(!musicOn); },
    get soundOn() { return soundOn; },
    get musicOn() { return musicOn; }
  };
})();
