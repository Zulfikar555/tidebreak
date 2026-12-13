// TIDEBREAK — sound: a small WebAudio synth. Harbour drone under the
// map, sonar pings, valve clanks and the low wash of the tide rising.
// No audio files; everything is oscillators and filtered noise.
'use strict';
var TB = window.TB;

TB.audio = (function () {
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var drone = ctx.createOscillator(), gain = ctx.createGain();
      drone.type = 'sine'; drone.frequency.value = 55;
      gain.gain.value = 0.015;
      drone.connect(gain); gain.connect(ctx.destination); drone.start();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  function noise(dur, vol, low) {
    if (muted) return;
    var c = ensure(); if (!c) return;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = low || 900;
    var g = c.createGain(); g.gain.value = vol || 0.12;
    src.connect(filter); filter.connect(g); g.connect(c.destination);
    src.start();
  }
  return {
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    select: function () { tone(660, 0.06, 'triangle', 0.04); },
    move: function () { noise(0.18, 0.05, 500); },
    shot: function (melee) { if (melee) noise(0.12, 0.14, 700); else tone(880, 0.14, 'sawtooth', 0.05, 220); },
    slam: function () { noise(0.3, 0.2, 300); tone(70, 0.3, 'sine', 0.16, 40); },
    mark: function () { tone(1175, 0.18, 'sine', 0.07); tone(1568, 0.24, 'sine', 0.05); },
    jack: function () { tone(180, 0.25, 'square', 0.05, 320); },
    ping: function () { tone(1046, 0.5, 'sine', 0.09); tone(2093, 0.35, 'sine', 0.04); },
    valve: function () { noise(0.45, 0.1, 600); tone(140, 0.4, 'triangle', 0.06, 90); },
    shock: function () { tone(1400, 0.2, 'sawtooth', 0.06, 300); },
    tide: function () { noise(1.1, 0.12, 400); tone(48, 1.1, 'sine', 0.1, 36); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) {
      setTimeout(function () { tone(f, 0.4, 'triangle', 0.08); }, i * 140);
    }); },
    lose: function () { tone(220, 0.9, 'sine', 0.1, 55); }
  };
})();
