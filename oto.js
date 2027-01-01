/* おと：BGMと効果音。曲も音も すべて この中で作っている（自作・音のファイルは使わない） */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var ac = null, sfx, send, bgm, duckG, bufs = {}, busy = {}, want = null, now = null, set = { snd: true, bgm: true }, LV = 0.34;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- 楽器（本番にも 書き出しにも 同じものを使う） ---------- */
  function osc(x, out, type, f, t, a, d, v, glide) { var o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + d * 0.8); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.03); }
  var nz = {};
  function noise(x) { var k = x.sampleRate; if (nz[k]) return nz[k]; var b = x.createBuffer(1, k, k), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (nz[k] = b); }
  function hiss(x, out, t, a, d, v, type, f0, f1, q) { var s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = noise(x); s.loop = true; f.type = type; f.Q.value = q || 0.8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + a + d + 0.03); }
  var I = {
    orgel: function (x, o, t, m, d, v) { var f = hz(m); osc(x, o, 'sine', f, t, 0.004, 1.9, v); osc(x, o, 'sine', f * 3.98, t, 0.002, 0.5, v * 0.16); osc(x, o, 'sine', f * 2, t, 0.003, 0.9, v * 0.14); },
    harp: function (x, o, t, m, d, v) { var f = hz(m); osc(x, o, 'triangle', f, t, 0.006, 1.2, v); osc(x, o, 'sine', f * 2, t, 0.004, 0.45, v * 0.22); },
    mokkin: function (x, o, t, m, d, v) { var f = hz(m); osc(x, o, 'sine', f, t, 0.003, 0.42, v); osc(x, o, 'sine', f * 3.93, t, 0.002, 0.09, v * 0.38); osc(x, o, 'triangle', f * 2, t, 0.002, 0.16, v * 0.12); },
    pizz: function (x, o, t, m, d, v) { var f = hz(m); osc(x, o, 'triangle', f, t, 0.005, 0.34, v); osc(x, o, 'sine', f, t, 0.005, 0.5, v * 0.7); },
    pad: function (x, o, t, m, d, v) { var f = hz(m), g = x.createGain(), l = x.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 620; l.Q.value = 0.3; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1.1, d * 0.4)); g.gain.setValueAtTime(v, t + d * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.9); l.connect(g); g.connect(o); [-4, 4].forEach(function (c) { var w = x.createOscillator(); w.type = 'sawtooth'; w.frequency.value = f; w.detune.value = c; w.connect(l); w.start(t); w.stop(t + d + 1); }); },
    suzu: function (x, o, t, m, d, v) { hiss(x, o, t, 0.004, 0.09, v, 'bandpass', 7800, 8600, 2.4); },
    shaka: function (x, o, t, m, d, v) { hiss(x, o, t, 0.012, 0.05, v, 'highpass', 5200, 6000, 0.6); }
  };
  function hall(x, sec, amt) { var k = x.sampleRate, n = Math.floor(k * sec), b = x.createBuffer(2, n, k), c = x.createConvolver(), g = x.createGain(); for (var q = 0; q < 2; q++) { var d = b.getChannelData(q), lp = 0; for (var i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.42; d[i] = lp * Math.pow(1 - i / n, 3.2); } } c.buffer = b; g.gain.value = amt; c.connect(g); return { i: c, o: g }; }

  /* ---------- 曲（自作）。[小節の中の拍, 音, ながさ] ---------- */
  var SONG = {
    chizu: { bpm: 80, lead: 'orgel', lv: 0.17,
      ch: [[53, 57, 60, 65], [52, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62], [45, 53, 60, 65], [43, 55, 58, 65], [48, 55, 60, 64], [48, 55, 58, 64], [53, 57, 60, 65], [45, 52, 60, 64], [46, 53, 58, 65], [41, 53, 57, 60], [43, 55, 58, 62], [48, 55, 60, 64], [41, 53, 57, 65], [41, 53, 60, 65]],
      me: [[[0, 81], [1.5, 79], [2, 77]], [[0, 79], [1, 76], [2, 72]], [[0, 74], [1, 77], [2, 81], [3.5, 79]], [[0, 77]], [[0, 72], [1, 77], [2, 79], [3, 81]], [[0, 82], [1.5, 81], [2, 79]], [[0, 76], [1, 79], [2, 84], [3.5, 82]], [[0, 79]], [[0, 81], [1, 84], [2, 86], [3.5, 84]], [[0, 81]], [[0, 79], [1, 77], [2, 74], [3, 77]], [[0, 72]], [[0, 74], [1, 79], [2, 77], [3, 74]], [[0, 76], [1.5, 77], [2, 79]], [[0, 77]], [[2, 72], [3, 79]]] },
    tatakai: { bpm: 112, lead: 'mokkin', lv: 0.2,
      ch: [[43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 67], [50, 57, 62, 66], [43, 59, 62, 67], [40, 59, 64, 67], [45, 60, 64, 69], [50, 60, 62, 66], [48, 60, 64, 67], [50, 57, 62, 66], [47, 59, 62, 66], [40, 59, 64, 67], [45, 60, 64, 69], [50, 60, 62, 66], [43, 59, 62, 67], [43, 59, 62, 67]],
      me: [[[0, 74], [0.5, 79], [1, 83], [2.5, 81], [3, 79]], [[0, 76], [0.5, 79], [1, 83], [2.5, 86], [3, 83]], [[0, 84], [0.5, 83], [1, 81], [1.5, 79], [2, 76], [3, 79]], [[0, 81], [2, 78], [3, 74]], [[0, 74], [0.5, 79], [1, 83], [2.5, 81], [3, 79]], [[0, 76], [0.5, 79], [1, 83], [1.5, 81], [2, 79]], [[0, 81], [0.5, 84], [1, 88], [2.5, 86], [3, 84]], [[0, 86], [3, 81]], [[0, 88], [1, 86], [1.5, 84], [2, 79]], [[0, 86], [1, 84], [1.5, 81], [2, 78]], [[0, 83], [0.5, 86], [1, 90], [2, 86], [3, 83]], [[0, 88], [2.5, 83], [3, 79]], [[0, 81], [0.5, 84], [1, 81], [1.5, 76], [2, 72], [3, 76]], [[0, 78], [0.5, 81], [1, 84], [2, 81], [3, 78]], [[0, 79], [1, 83], [2, 86]], [[0, 83], [0.5, 81], [1, 79]]] },
    shizuka: { bpm: 66, lead: 'orgel', lv: 0.09,
      ch: [[41, 57, 60, 64], [40, 55, 59, 62], [38, 53, 57, 64], [36, 55, 59, 64], [41, 57, 60, 64], [43, 55, 59, 62], [45, 55, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [43, 55, 59, 64], [40, 55, 59, 62], [45, 52, 60, 64], [38, 53, 57, 60], [43, 53, 59, 62], [36, 55, 60, 64], [36, 55, 59, 62]],
      me: [[[0, 76], [2, 79]], [[1, 74]], [[0, 77], [2, 72]], [[1, 71]], [[0, 72], [2, 76]], [[1, 79]], [[0, 76], [3, 72]], [], [[0, 81], [2, 77]], [[1, 76]], [[0, 74], [2, 79]], [[1, 76]], [[0, 72], [2, 77]], [[1, 74]], [[0, 72]], []] }
  };
  function score(x, name, dry, wet) {
    var s = SONG[name], b = 60 / s.bpm; function p(i, bar, beat, m, d, v, w) { var t = (bar * 4 + beat) * b + 0.01; I[i](x, dry, t, m, d * b, v); if (w) I[i](x, wet, t, m, d * b, v * w); }
    s.ch.forEach(function (ch, n) {
      var i; s.me[n].forEach(function (q) { p(s.lead, n, q[0], q[1], 1, s.lv, 0.5); });
      if (name === 'chizu') { ch.slice(1).forEach(function (m) { p('pad', n, 0, m, 4, 0.02, 0.4); }); p('harp', n, 0, ch[0], 3, 0.1, 0.2); [1, 2, 3, 2, 1, 2, 3].forEach(function (k, j) { p('harp', n, 0.5 + j * 0.5, ch[k], 1, 0.042, 0.4); }); if (n >= 8) for (i = 0; i < 4; i++) p('suzu', n, i, 0, 0, i % 2 ? 0.02 : 0.011, 0.3); }
      else if (name === 'tatakai') { [[0, 0], [1.5, 0], [2, 7], [3, 0]].forEach(function (q) { p('pizz', n, q[0], ch[0] + (q[1] && ch[0] < 46 ? 7 : 0), 1, 0.17, 0.08); }); [0.5, 1.5, 2.5, 3.5].forEach(function (k) { ch.slice(1).forEach(function (m) { p('mokkin', n, k, m, 1, 0.038, 0.3); }); }); for (i = 0; i < 8; i++) p('shaka', n, i / 2, 0, 0, i % 2 ? 0.03 : 0.014); [1, 3].forEach(function (k) { p('suzu', n, k, 0, 0, 0.04, 0.3); }); if (n >= 8) ch.slice(1).forEach(function (m) { p('pad', n, 0, m + 12, 4, 0.01, 0.4); }); }
      else { ch.forEach(function (m, k) { p('pad', n, 0, m, 4, k ? 0.02 : 0.026, 0.5); }); p('harp', n, 0, ch[1], 1, 0.035, 0.5); p('harp', n, 2, ch[2], 1, 0.028, 0.5); }
    });
    return s.ch.length * 4 * b;
  }
  function render(name, cb) {
    if (bufs[name]) return cb(); if (busy[name] || !OC) return; busy[name] = 1;
    var s = SONG[name], len = s.ch.length * 4 * 60 / s.bpm, tail = 3, x; try { x = new OC(2, Math.ceil((len + tail) * 24000), 24000); } catch (e) { try { x = new OC(2, Math.ceil((len + tail) * 44100), 44100); } catch (e2) { return; } }
    var h = hall(x, 2.2, 0.55), out = x.createGain(); out.connect(x.destination); h.o.connect(out); score(x, name, out, h.i);
    x.oncomplete = function (ev) { var r = ev.renderedBuffer, k = r.sampleRate, n = Math.round(len * k), o = ac.createBuffer(2, n, k); for (var q = 0; q < 2; q++) { var a = r.getChannelData(q), d = o.getChannelData(q); for (var i = 0; i < n; i++) d[i] = a[i] + (n + i < a.length ? a[n + i] : 0); } bufs[name] = o; busy[name] = 0; cb(); };
    x.startRendering();
  }
  function stop(f) { if (!now) return; var n = now, t = ac.currentTime; now = null; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + f); try { n.s.stop(t + f + 0.05); } catch (e) {} }
  function sync() {
    if (!ac) return; if (!set.bgm || !want || document.hidden) return stop(0.25); if (now && now.name === want) return; var w = want;
    render(w, function () { if (want !== w || !set.bgm || document.hidden || (now && now.name === w)) return; stop(0.7); var s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = bufs[w]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.4); s.connect(g); g.connect(duckG); s.start(); now = { name: w, s: s, g: g }; });
  }
  function res() { try { var p = ac.resume(); if (p && p.catch) p.catch(function () {}); return p; } catch (e) {} }
  function boot() {
    if (!AC) return; if (!ac) { try { ac = new AC(); } catch (e) { return; }
      var cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; cp.connect(ac.destination); sfx = ac.createGain(); sfx.gain.value = 0.9; sfx.connect(cp); var h = hall(ac, 1.3, 0.5); send = h.i; h.o.connect(cp); bgm = ac.createGain(); bgm.gain.value = LV; duckG = ac.createGain(); duckG.connect(bgm); bgm.connect(cp); }
    if (ac.state !== 'running') res(); sync();
  }
  ['pointerdown', 'pointerup', 'touchend', 'click'].forEach(function (e) { document.addEventListener(e, function () { if (!ac || ac.state !== 'running') boot(); }, true); });
  document.addEventListener('visibilitychange', function () { if (!ac) return; if (document.hidden) stop(0.1); else { res(); sync(); } });

  /* ---------- 効果音 ---------- */
  function n(i, m, at, v, w) { var t = ac.currentTime + 0.01 + at; I[i](ac, sfx, t, m, 1, v); I[i](ac, send, t, m, 1, v * (w === undefined ? 0.5 : w)); }
  function on(fn) { return function (a) { if (!set.snd || !ac) return; function go() { try { fn(a); } catch (e) {} } if (ac.state === 'running') return go(); var at = Date.now(), p = res(); if (p && p.then) p.then(function () { if (ac.state === 'running' && Date.now() - at < 700) go(); }, function () {}); }; }
  var PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
  Koe.use(function () { return set.snd || set.bgm; }, function () { if (!ac || ac.state !== 'running') boot(); return ac; });
  window.Oto = {
    pon: on(function (i) { n('mokkin', PENTA[(i || 0) % 11], 0, 0.3, 0.4); }),
    hit: on(function () { var t = ac.currentTime + 0.01; hiss(ac, sfx, t, 0.09, 0.14, 0.22, 'bandpass', 700, 3800, 0.9); osc(ac, sfx, 'sine', 170, t + 0.24, 0.003, 0.24, 0.5, 52); hiss(ac, sfx, t + 0.24, 0.002, 0.11, 0.26, 'lowpass', 2600, 380); [88, 91, 96].forEach(function (m, i) { n('orgel', m, 0.3 + i * 0.06, 0.1, 0.9); }); }),
    oshii: on(function () { n('mokkin', 67, 0, 0.2, 0.5); n('mokkin', 63, 0.15, 0.17, 0.5); }),
    seikai: on(function () { [79, 84, 88].forEach(function (m, i) { n('orgel', m, i * 0.075, 0.17, 0.7); }); }),
    win: on(function () { [[0, [60, 72, 76]], [0.16, [67, 79]], [0.32, [72, 84]], [0.52, [65, 77, 81]], [0.7, [67, 79, 83]], [0.92, [60, 67, 76, 84, 88]]].forEach(function (q, k) { q[1].forEach(function (m) { n(m < 70 ? 'harp' : 'orgel', m, q[0], k === 5 ? 0.15 : 0.12, 0.8); if (m < 80) n('mokkin', m, q[0], 0.08, 0.3); }); }); [91, 96, 100].forEach(function (m, i) { n('orgel', m, 1.05 + i * 0.08, 0.06, 1); }); }),
    coin: on(function () { n('orgel', 95, 0.02, 0.09, 0.6); n('orgel', 100, 0.09, 0.1, 0.8); }),
    tick: on(function (hard) { n('mokkin', hard ? 84 : 77, 0, hard ? 0.22 : 0.15, 0.2); }),
    count: on(function (last) { n('orgel', last ? 88 : 76, 0, 0.18, 0.6); }),
    hanko: on(function () { var t = ac.currentTime + 0.01; osc(ac, sfx, 'sine', 120, t, 0.003, 0.18, 0.5, 60); hiss(ac, sfx, t, 0.002, 0.07, 0.16, 'lowpass', 1500, 300); [84, 88, 91].forEach(function (m, i) { n('orgel', m, 0.16 + i * 0.08, 0.13, 0.8); }); }),
    gara: on(function () { for (var i = 0; i < 9; i++) { var t = ac.currentTime + 0.01 + i * 0.115; hiss(ac, sfx, t, 0.002, 0.05, 0.13, 'bandpass', 1500 + (i % 3) * 400, 900, 2); n('mokkin', 60 + (i % 3) * 3, i * 0.115, 0.07, 0.2); } osc(ac, sfx, 'sine', 210, ac.currentTime + 1.45, 0.003, 0.12, 0.3, 130); osc(ac, sfx, 'sine', 230, ac.currentTime + 1.72, 0.003, 0.1, 0.18, 140); }),
    paka: on(function () { osc(ac, sfx, 'triangle', 340, ac.currentTime + 0.01, 0.002, 0.08, 0.3, 700); [72, 76, 79, 84, 88, 91, 96].forEach(function (m, i) { n('orgel', m, 0.05 + i * 0.055, 0.12, 0.9); }); }),
    // 画面から つかう
    bgm: function (name) { want = name; if (ac) sync(); },
    set: function (snd, b) { set.snd = snd; set.bgm = b; if (ac) { Koe.wake(); sync(); } },
    duck: function (b) { if (!ac) return; duckG.gain.cancelScheduledValues(ac.currentTime); duckG.gain.setTargetAtTime(b ? 0.25 : 1, ac.currentTime, 0.12); },
    _: { SONG: SONG, render: function (name, cb) { boot(); render(name, function () { cb(bufs[name]); }); }, state: function () { return { ac: ac && ac.state, now: now && now.name, want: want }; } }
  };
})();
