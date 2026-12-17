/* Весёлые звуки на Web Audio (файлы не нужны). Выключатель запоминается в браузере. */
(function () {
  var ctx = null, on = true;
  try { on = localStorage.getItem('iz-sound') !== 'off'; } catch (e) {}

  function ac() {
    if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, t0, dur, type, vol, slideTo) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var S = {
    bulb: function () { tone(880, 0, .09, 'triangle', .16); tone(1320, .06, .12, 'triangle', .14); },
    spool: function () { tone(520, 0, .08, 'square', .09); tone(660, .07, .08, 'square', .09); tone(880, .14, .14, 'square', .09); },
    hit: function () { tone(220, 0, .28, 'sawtooth', .16, 70); },
    start: function () { tone(440, 0, .08, 'triangle', .15); tone(660, .09, .08, 'triangle', .15); tone(880, .18, .16, 'triangle', .15); },
    over: function () { tone(440, 0, .2, 'triangle', .16, 330); tone(330, .2, .2, 'triangle', .16, 247); tone(220, .4, .4, 'triangle', .16, 147); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, i * .1, .16, 'triangle', .15); }); },
    pop: function () { tone(300, 0, .12, 'sine', .14, 700); }
  };
  window.IZ_SOUND = function (n) { if (on && S[n]) { try { S[n](); } catch (e) {} } };
  window.IZ_SOUND_STATE = function () { return on; };
  window.IZ_SOUND_TOGGLE = function () {
    on = !on; try { localStorage.setItem('iz-sound', on ? 'on' : 'off'); } catch (e) {}
    if (on) { ac(); S.pop(); }
    return on;
  };
})();
