/* キャラクターの絵（すべて自作の図形）。足もとが (0,0)、右むき、上が マイナス。t＝秒 */
(function () {
  'use strict';
  var c, L = '#2A2340', cache = {};
  function P(d) { return cache[d] || (cache[d] = new Path2D(d)); }
  function E(x, y, rx, ry, a) { var p = new Path2D(); p.ellipse(x, y, rx, ry === undefined ? rx : ry, a || 0, 0, 7); return p; }
  function R(x, y, w, h, r) { return P('M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'q0 ' + r + ' ' + -r + ' ' + r + 'h' + -(w - 2 * r) + 'q' + -r + ' 0 ' + -r + ' ' + -r + 'v' + -(h - 2 * r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'z'); }
  // 面：明るい所(x,y)から r の はんいで 暗くなる
  function part(p, a, b, x, y, r, lw, line) {
    var g = c.createRadialGradient(x, y, r * 0.05, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fill(p); if (lw !== 0) { c.strokeStyle = line || L; c.lineWidth = lw || 2.4; c.stroke(p); }
  }
  function flat(p, col) { c.fillStyle = col; c.fill(p); }
  function line(d, col, w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(typeof d === 'string' ? P(d) : d); }
  function inside(p, fn) { c.save(); c.clip(p); fn(); c.restore(); }
  function tr(x, y, a, fn, sx, sy) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx) c.scale(sx, sy === undefined ? sx : sy); fn(); c.restore(); }
  function star(x, y, r, col, lw) { var p = new Path2D(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); flat(p, col); if (lw) line(p, L, lw); }
  function blink(t, s) { return ((t + (s || 0)) % 3.7) < 0.13; }
  function eye(x, y, rx, ry, iris, shut) {
    if (shut) { c.lineCap = 'round'; line('M' + (x - rx) + ' ' + y + 'q' + rx + ' ' + ry * 0.6 + ' ' + 2 * rx + ' 0', L, 2.4); return; }
    var p = E(x, y, rx, ry); flat(p, L); inside(p, function () { flat(E(x, y + ry * 0.75, rx * 1.1, ry * 0.8), iris); });
    flat(E(x + rx * 0.25, y - ry * 0.42, rx * 0.42, ry * 0.34), '#fff'); flat(E(x - rx * 0.4, y + ry * 0.45, rx * 0.2, ry * 0.16), 'rgba(255,255,255,.85)');
  }
  function cheeks(x1, x2, y, r) { flat(E(x1, y, r || 4.5, (r || 4.5) * 0.62), 'rgba(255,110,120,.42)'); flat(E(x2, y, r || 4.5, (r || 4.5) * 0.62), 'rgba(255,110,120,.42)'); }
  function smile(x, y, w, open) { c.lineCap = 'round'; if (open) { var p = P('M' + (x - w) + ' ' + y + 'q' + w + ' ' + 3 + ' ' + 2 * w + ' 0q' + -w * 0.2 + ' ' + w * 1.7 + ' ' + -w + ' ' + w * 1.7 + 'q' + -w * 0.8 + ' 0 ' + -w + ' ' + -w * 1.7 + 'z'); flat(p, '#8E2A3C'); inside(p, function () { flat(E(x, y + w * 1.6, w * 0.7, w * 0.7), '#FF8A94'); }); line(p, L, 2); } else line('M' + (x - w) + ' ' + y + 'q' + w + ' ' + w * 0.9 + ' ' + 2 * w + ' 0', L, 2.2); }

  /* ---------- ゆうしゃ ---------- */
  var MUFF = { '': ['#FF6A55', '#B81E2C'], midori: ['#6FD98A', '#1E7F4C'], sora: ['#8FE0FF', '#2A7FC4'], momo: ['#FFB3D1', '#D9508A'], niji: null };
  function muffCol(id, t) { if (id === 'niji') { var h = (t * 60) % 360; return ['hsl(' + h + ',95%,72%)', 'hsl(' + ((h + 70) % 360) + ',80%,48%)']; } return MUFF[id || ''] || MUFF['']; }
  var KEN = { '': ['#FFFFFF', '#9FB2C9', '#F2C230'], honoo: ['#FFE27A', '#F2541E', '#8A2A3C'], koori: ['#F2FDFF', '#4FBDEB', '#3A6FC4'], happa: ['#D6F58A', '#3FA34D', '#8A5A33'], hoshi: ['#FFF7C2', '#F2B21B', '#7A4FC4'] };
  function sword(id, t) {
    var k = KEN[id || ''] || KEN[''];
    if (id) { c.save(); c.globalAlpha *= 0.35 + 0.12 * Math.sin(t * 6); flat(E(0, -32, 13, 30), k[1]); c.restore(); }
    if (id === 'happa') { part(P('M0 -6Q-15 -26 0 -58Q15 -26 0 -6Z'), k[0], k[1], -4, -38, 30, 2.2); line('M0 -8V-50M0 -20l-6 -6M0 -20l6 -6M0 -32l-5 -5M0 -32l5 -5', '#2E7D3A', 1.4); }
    else { part(P('M-5 -8L-5.5 -44L0 -56L5.5 -44L5 -8Z'), k[0], k[1], -3, -40, 34, 2.2); line('M0 -12V-46', 'rgba(255,255,255,.85)', 1.8); if (id === 'hoshi') star(0, -54, 11, '#FFE27A', 2); }
    if (id === 'honoo') for (var i = 0; i < 3; i++) { var u = (t * 1.6 + i / 3) % 1; flat(E(Math.sin(i * 4 + t * 5) * 6, -20 - u * 42, 4 * (1 - u) + 1), 'rgba(255,170,40,' + (1 - u) + ')'); }
    part(R(-10, -10, 20, 6, 3), '#FFF0B0', k[2], -4, -9, 14, 2); part(R(-3, -5, 6, 11, 2.5), '#A9713A', '#5A3A1A', -1, -3, 9, 2); part(E(0, 7, 3.4), '#FFF0B0', k[2], -1, 6, 5, 1.8);
  }
  function hat(id, t) {
    if (id === 'santa') {
      part(P('M-22 -78Q-16 -108 -4 -108Q-24 -112 -33 -92Q-28 -100 -20 -96Q-22 -88 -22 -78Q2 -70 25 -80Q20 -108 -4 -108Z'), '#FF7A66', '#B81E2C', 2, -100, 36);
      part(R(-26, -84, 54, 12, 6), '#fff', '#C9D8EE', -6, -82, 34); part(E(-33, -90, 7), '#fff', '#C9D8EE', -35, -93, 10);
    } else if (id === 'oukan') {
      part(P('M-19 -78L-23 -101L-10 -91L1 -108L12 -91L25 -101L21 -78Q1 -72 -19 -78Z'), '#FFF3B0', '#D9960F', -6, -96, 34);
      part(E(1, -86, 4.5), '#FFB0B0', '#D9304A', 0, -88, 6, 1.6); part(E(-12, -84, 2.8), '#BFF0FF', '#2F7BE0', -13, -85, 4, 1.4); part(E(14, -84, 2.8), '#C6F5C0', '#2E9E5A', 13, -85, 4, 1.4);
    } else if (id === 'nekomimi') {
      [[-15, -80, -0.3], [17, -82, 0.3]].forEach(function (q) { tr(q[0], q[1], q[2] + Math.sin(t * 2) * 0.05, function () { part(P('M-11 2Q-9 -20 0 -25Q9 -20 11 2Z'), '#8A6A5A', '#4A322C', -2, -14, 20); flat(P('M-6 0Q-5 -13 0 -17Q5 -13 6 0Z'), '#FFB3C4'); }); });
    } else if (id === 'kanmuri') {
      line('M-22 -74Q2 -90 25 -75', '#3FA34D', 6);
      [[-20, -76, '#FF9AB8'], [-10, -82, '#FFE27A'], [2, -84, '#fff'], [14, -82, '#B59AF2'], [23, -76, '#FF9AB8']].forEach(function (q) { for (var i = 0; i < 5; i++) { var a = i * 1.257; part(E(q[0] + Math.cos(a) * 4, q[1] + Math.sin(a) * 4, 3.4), '#fff', q[2], q[0], q[1], 9, 1.2); } flat(E(q[0], q[1], 2.4), '#F2A01B'); });
    } else if (id === 'mahoubou') {
      part(P('M-18 -80Q-12 -108 -20 -122Q10 -116 22 -80Q2 -74 -18 -80Z'), '#A98AF2', '#4A2F9E', -2, -106, 40); part(E(2, -79, 34, 8), '#A98AF2', '#4A2F9E', -8, -82, 38);
      line('M-17 -84Q2 -78 21 -84', '#F2C230', 5); star(2, -97, 7, '#FFE27A', 1.6);
    }
  }
  function heroHead(eq, t, o) {
    part(P('M-27 -56Q-34 -82 -10 -89Q20 -95 28 -70Q31 -56 24 -48L-20 -46Q-27 -50 -27 -56Z'), '#8A5638', '#4A2A20', -8, -80, 44);
    part(E(1, -61, 24, 21.5), '#FFEBD2', '#F6BE93', 6, -68, 36); part(E(-19, -57, 5, 6), '#FFE0C0', '#EFAF84', -18, -59, 8);
    cheeks(-5, 23, -51); var s = o.shut || blink(t);
    eye(4, -60, 4.6, 6.6, '#4F8FE8', s); eye(18, -60, 4.2, 6.6, '#4F8FE8', s);
    line(o.attack ? 'M-1 -71l9 3M23 -71l-8 3' : 'M-1 -70q5 -3 9 -1M14 -71q5 -2 8 1', '#4A2A20', 2.4); smile(11, -50, 4, o.attack || o.happy);
    part(P('M-26 -54Q-32 -82 -8 -88Q20 -93 28 -68Q28 -64 26 -61L21 -72L17 -65L9 -75L4 -65L-4 -75L-9 -61L-14 -68L-16 -50Q-24 -48 -26 -54Z'), '#A86A42', '#5E3626', -6, -82, 38);
    if (!eq.boushi || eq.boushi === 'nekomimi') part(P('M-9 -86L-15 -97L-1 -91L6 -101L12 -88Q2 -92 -9 -86Z'), '#A86A42', '#6E4028', -2, -94, 18);
    line('M-13 -80Q0 -88 13 -83', 'rgba(255,225,180,.55)', 3.2); if (eq.boushi) hat(eq.boushi, t);
  }
  function hero(t, o) {
    var eq = o.eq || {}, m = muffCol(eq.muff, t), p = o.act || 0, md = o.mode, w = Math.sin(t * 3), leg = o.run ? Math.sin(t * 11) * 7 : 0, i;
    // マフラーの しっぽ
    [0, 1].forEach(function (i) { var a = Math.sin(t * 4 + i) * 5 - (p ? 8 : 0), y = -38 + i * 5, d = new Path2D(); d.moveTo(-8, y - 4); d.bezierCurveTo(-22, y - 10 + a, -28, y + 6 - a, -46 + i * 8, y - 4 + a); d.lineTo(-44 + i * 8, y + 7 + a); d.bezierCurveTo(-28, y + 16 - a, -20, y + 2 + a, -8, y + 7); d.closePath(); part(d, m[0], m[1], -14, y - 4, 38); });
    // 足
    [[-8, leg], [8, -leg]].forEach(function (q) { tr(q[0] + q[1] * 0.6, -Math.max(0, q[1]) * 0.6 + (o.legup || 0), 0, function () { part(R(-5, -24, 11, 16, 3), '#5F76B5', '#2C3A70', -2, -20, 16, 2.2); part(P('M-7 -14H6V-7Q13 -7 13 0H-8Z'), '#B87A4A', '#6A3E22', -2, -10, 16); part(R(-9, -17, 17, 6, 3), '#fff', '#CBD8EC', -3, -16, 14, 2); }); });
    tr(0, o.noBob ? 0 : w * 0.8, 0, function () {
      // たて（おく）
      if (!md) tr(21, -28 + w * 0.6, 0.08, function () { part(E(0, 0, 15, 16.5), '#FFF0B0', '#C98A1B', -5, -6, 24); part(E(0, 0, 11, 12.5), '#7FC4FF', '#2456A8', -4, -5, 18, 1.8); for (i = 0; i < 3; i++) tr(0, 0, i * Math.PI / 3, function () { line('M0 -8V8M-2.6 -6.5L0 -4L2.6 -6.5M-2.6 6.5L0 4L2.6 6.5', '#fff', 1.8); }); });
      else tr(14, -36, o.armR === undefined ? -0.5 : o.armR, function () { part(R(-5, -2, 10, 16, 5), '#6FA8F5', '#2A56A8', -2, 2, 14, 2.2); part(E(0, 15, 5.4), '#D49A66', '#8A5530', -1, 13, 8, 2); });
      // コート
      var b = P('M-15 -43Q-19 -28 -21 -17Q0 -10 21 -17Q19 -30 14 -43Z'); part(b, '#7FB4FA', '#2750A5', -5, -36, 34);
      line('M1 -40V-17', 'rgba(20,30,90,.35)', 2); part(P('M-19 -30Q0 -24 18 -30L19 -25Q0 -19 -20 -25Z'), '#A9713A', '#5E3A1E', -4, -29, 22, 1.8); part(R(-4, -29.5, 9, 8, 2), '#FFF3B0', '#D9960F', -1, -28, 9, 1.6);
      part(P('M-22 -20Q0 -12 22 -20Q25 -14 21 -11Q0 -4 -21 -11Q-25 -14 -22 -20Z'), '#fff', '#C9D8EE', -5, -17, 32);
      if (!md) { } heroHead(eq, t, { attack: p > 0, happy: o.happy, shut: o.shut });
      part(P('M-17 -45Q0 -36 19 -45Q23 -39 18 -35Q0 -27 -16 -35Q-21 -39 -17 -45Z'), m[0], m[1], -5, -42, 28);
      // けんを もつ手
      var a1 = 0.5 + w * 0.04, a2 = -0.42 + w * 0.05;
      if (p) { var q = p < 0.25 ? p / 0.25 : 1, s = p < 0.25 ? 0 : p < 0.55 ? 1 - Math.pow(1 - (p - 0.25) / 0.3, 3) : 1, r = p > 0.72 ? (p - 0.72) / 0.28 : 0; a1 = (0.5 + q * 2.1 + s * 2.3) * (1 - r) + (0.5 + 6.283) * r; a2 = (-0.42 - q * 0.8 + s * 3.0) * (1 - r) - 0.42 * r; }
      if (md) a1 = o.armL === undefined ? 0.5 : o.armL;
      tr(-13, -36, a1, function () { part(R(-5.5, -3, 11, 17, 5.5), '#8ABCFB', '#2E5CB4', -2, 0, 16, 2.2); if (!md) tr(0, 14, a2 - a1, function () { sword(eq.ken, t); }); part(E(0, 15, 5.8), '#E0A874', '#8A5530', -1, 13, 9, 2); });
      if (p > 0.25 && p < 0.7) { var al = 1 - (p - 0.25) / 0.45; c.save(); c.globalAlpha *= al; c.beginPath(); c.arc(0, -42, 66, -2.4 + (p - 0.25) * 3, 0.5); c.arc(6, -38, 46, 0.4, -2.2 + (p - 0.25) * 3, true); c.closePath(); c.fillStyle = { honoo: '#FFB04A', koori: '#A8ECFF', happa: '#C6F58A', hoshi: '#FFE98A' }[eq.ken] || '#fff'; c.fill(); c.restore(); }
    });
  }

  /* ---------- まもの・なかま ---------- */
  var K = {};
  function slime(a, b, iris, top) { return function (t, o) {
    var s = Math.sin(t * 3.4), hop = Math.max(0, Math.sin(t * 1.7)) * 5;
    tr(0, -hop, 0, function () {
      var p = P('M-34 -3Q-41 -20 -28 -36Q-15 -50 2 -50Q20 -49 30 -35Q41 -19 34 -3Q30 1 0 1Q-30 1 -34 -3Z'); c.save(); c.globalAlpha *= 0.96; part(p, a, b, -8, -34, 54, 2.6); c.restore();
      inside(p, function () { flat(E(0, 4, 36, 14), 'rgba(255,255,255,.18)'); flat(E(-22, -12, 4.5), 'rgba(255,255,255,.3)'); flat(E(25, -27, 3), 'rgba(255,255,255,.35)'); flat(E(-16, -22, 2.4), 'rgba(255,255,255,.35)'); });
      flat(E(-16, -37, 8, 4.6, -0.6), 'rgba(255,255,255,.75)'); flat(E(-25, -28, 2.6, 3.4, 0.4), 'rgba(255,255,255,.65)');
      var h = blink(t, 1); eye(3, -22, 5, 7, iris, h || o.hurt); eye(21, -22, 4.6, 7, iris, h || o.hurt); cheeks(-5, 28, -12); smile(12, -13, 4.5, !o.hurt); top(t);
    }, 1 + s * 0.045, 1 - s * 0.05);
  }; }
  K.slime = slime('#C6F5A0', '#2E9E5A', '#4FD08A', function (t) { tr(0, -49, Math.sin(t * 2.2) * 0.12, function () { line('M0 2Q-1 -5 0 -10', '#2E7D3A', 3.4); part(P('M0 -9Q-16 -10 -18 -21Q-4 -24 0 -9Z'), '#D6F58A', '#3FA34D', -10, -18, 16, 2); part(P('M0 -9Q15 -8 19 -18Q6 -24 0 -9Z'), '#D6F58A', '#3FA34D', 10, -18, 16, 2); }); });
  K.yukislime = slime('#F2FDFF', '#5FAEE8', '#4F9CF0', function () { part(P('M-24 -37Q-20 -56 2 -57Q22 -56 26 -38Q21 -32 16 -39Q11 -31 4 -39Q-3 -30 -9 -38Q-16 -31 -24 -37Z'), '#fff', '#C6DCF2', -6, -52, 34, 2.2); part(P('M2 -55L-5 -68L3 -77L10 -67Z'), '#fff', '#6FC8F5', 0, -70, 16, 2); });
  K.kinslime = slime('#FFF9CF', '#E8A00F', '#F2A01B', function (t) { star(1, -57 + Math.sin(t * 3) * 1.5, 11, '#FFE27A', 2); for (var i = 0; i < 3; i++) { var u = (t * 0.7 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(u * 3.14); star(-34 + i * 34, -20 - i % 2 * 26 - u * 8, 5, '#fff'); c.restore(); } });

  function obake(a, b, iris, ice) { return function (t, o) {
    tr(0, -12 + Math.sin(t * 2.2) * 5, Math.sin(t * 1.4) * 0.05, function () {
      var d = new Path2D(), i, w = Math.sin(t * 5) * 3; d.moveTo(-28, -4); d.bezierCurveTo(-36, -44, -30, -78, 0, -79); d.bezierCurveTo(31, -78, 36, -42, 29, -4);
      for (i = 0; i < 4; i++) { var x = 29 - i * 14.25; d.quadraticCurveTo(x - 3.5, 9 + (i % 2 ? w : -w), x - 7, 0); d.quadraticCurveTo(x - 10, -9, x - 14.25, -4); } d.closePath();
      c.save(); c.globalAlpha *= 0.94; part(d, a, b, -8, -56, 72, 2.6, '#4A4A86'); c.restore(); flat(E(-16, -62, 6, 10, 0.6), 'rgba(255,255,255,.8)');
      [[-30, -34, 0.7], [30, -34, -0.7]].forEach(function (q, j) { tr(q[0], q[1], q[2] + Math.sin(t * 3 + j) * 0.25, function () { part(E(0, 6, 6, 11), a, b, -2, 0, 16, 2.4, '#4A4A86'); }); });
      var h = blink(t, 2); eye(-3, -46, 6, 8.6, iris, h || o.hurt); eye(18, -46, 5.6, 8.6, iris, h || o.hurt); cheeks(-13, 26, -34, 5); smile(8, -33, 5, !o.hurt);
      if (ice) { [[-14, -74, -0.3, 17], [2, -79, 0, 24], [17, -73, 0.35, 16]].forEach(function (q) { tr(q[0], q[1], q[2], function () { part(P('M-6 4L-5 ' + -q[3] * 0.6 + 'L0 ' + -q[3] + 'L5 ' + -q[3] * 0.6 + 'L6 4Z'), '#fff', '#4FBDEB', -2, -10, 20, 2); }); }); }
      else { part(P('M-28 -22Q0 -12 29 -22L30 -13Q0 -3 -29 -13Z'), '#8FD0FF', '#2F6FCF', -6, -18, 34, 2.2); part(P('M12 -14L24 -15L25 6L14 7Z'), '#8FD0FF', '#2F6FCF', 16, -12, 22, 2.2); line('M15 -2L24 -3', '#fff', 2.4); }
    });
  }; }
  K.obake = obake('#FFFFFF', '#B9B6EE', '#7A6AE0', false);
  K.koobake = obake('#F0FDFF', '#7FC4EE', '#2F9CE0', true);

  function fukurou(a, b, r1, r2, orb) { return function (t, o) {
    var w = Math.sin(t * 2.4);
    tr(0, w * 0.8, 0, function () {
      [-9, 11].forEach(function (x) { part(P('M' + (x - 8) + ' 0Q' + (x - 6) + ' -8 ' + x + ' -8Q' + (x + 8) + ' -8 ' + (x + 10) + ' 0Z'), '#FFD58A', '#D98A1B', x, -6, 10, 2); });
      part(P('M-26 -8Q-36 -44 -20 -62L22 -62Q36 -42 28 -8Q0 2 -26 -8Z'), a, b, -6, -44, 50); part(E(5, -22, 17, 19), '#FFF9EA', '#E3CDA6', 0, -30, 26, 0);
      line('M-4 -28q4 5 8 0M6 -28q4 5 8 0M1 -18q4 5 8 0M11 -18q4 5 8 0', b, 1.8);
      part(P('M-24 -52Q-46 -30 -34 -4Q-18 -8 -12 -20Q-20 -36 -10 -50Z'), r1, r2, -24, -42, 44); part(P('M20 -52Q38 -34 33 -10Q24 -12 21 -22Q24 -38 14 -50Z'), r1, r2, 26, -40, 36);
      part(E(3, -62, 28, 22), a, b, -5, -72, 42); [-8, 17].forEach(function (x) { part(E(x, -60, 13.5, 13.5), '#FFFDF4', '#E8D3AA', x - 3, -64, 18, 1.8); });
      var h = blink(t, 0.6) || o.hurt; eye(-6, -60, 7, 8, orb, h); eye(17, -60, 7, 8, orb, h); part(P('M2 -57Q6 -60 10 -57L6 -47Z'), '#FFE08A', '#E08A1B', 5, -56, 9, 1.8);
      part(P('M-20 -80Q-14 -104 -28 -122Q8 -120 26 -80Q3 -73 -20 -80Z'), r1, r2, -4, -106, 42); part(E(3, -79, 36, 8), r1, r2, -8, -83, 40); line('M-19 -85Q3 -78 24 -85', '#F2C230', 5); star(4, -98, 6.5, '#FFE27A', 1.6);
      tr(35, -30, 0.12 + (o.hurt ? 0.3 : w * 0.06), function () { line('M0 28V-36', L, 7); line('M0 28V-36', '#9A6A3E', 4); c.save(); c.globalAlpha *= 0.35 + 0.2 * Math.sin(t * 5); flat(E(0, -44, 17), orb); c.restore(); part(E(0, -44, 9), '#fff', orb, -3, -47, 13); part(E(0, -2, 6), a, b, -2, -4, 9, 2); });
    });
  }; }
  K.fukurou = fukurou('#E6EEFA', '#8BA3C9', '#7FA6F2', '#2F3F9E', '#4FC4F5');
  K.fukurou2 = fukurou('#E8C9A0', '#8E5A38', '#F27A5A', '#8E1F3C', '#FF8A2E');

  function golem(a, b, d, core, ice) { return function (t, o) {
    var w = Math.sin(t * 1.8), hit = o.hurt ? 4 : 0;
    [-17, 17].forEach(function (x) { part(P('M' + (x - 13) + ' 0L' + (x - 14) + ' -16Q' + x + ' -25 ' + (x + 13) + ' -16L' + (x + 14) + ' 0Z'), a, d, x - 5, -14, 26); });
    tr(0, w * 1.4, 0, function () {
      [[-42, 1], [42, -1]].forEach(function (q) { tr(q[0], -62, w * 0.08 * q[1], function () { part(P('M-12 4Q-14 -12 0 -13Q14 -12 12 4L9 22L-9 22Z'), a, b, -4, -6, 30); part(P('M-14 24Q-17 44 -8 52L9 52Q17 44 13 24Q0 16 -14 24Z'), a, d, -4, 28, 32); line('M-4 52V43M4 52V43', L, 2); }); });
      part(P('M-34 -72Q0 -86 35 -72Q42 -44 26 -20Q0 -10 -26 -20Q-42 -44 -34 -72Z'), a, b, -10, -62, 62);
      line('M-26 -56l9 7l-5 9M25 -36l-8 -4l-2 -8M-20 -28l7 -2', d, 2.6);
      c.save(); c.globalAlpha *= 0.45 + 0.25 * Math.sin(t * 4); flat(E(4, -46, 17), core); c.restore(); part(P('M4 -59L14 -46L4 -33L-6 -46Z'), '#fff', core, 0, -50, 17, 2.2);
      part(P('M-22 -78Q-26 -104 -8 -109L15 -109Q32 -103 28 -78Q3 -69 -22 -78Z'), a, b, -4, -100, 42); flat(P('M-14 -97H25V-84Q6 -80 -13 -84Z'), 'rgba(20,20,50,.75)');
      if (blink(t, 1.4) || o.hurt) line('M-4 -90h8M14 -90h8', core, 3); else { flat(E(0, -90, 4.6, 5), core); flat(E(18, -90, 4.6, 5), core); flat(E(1, -91.5, 1.7), '#fff'); flat(E(19, -91.5, 1.7), '#fff'); }
      if (ice) [[-16, -105, -0.35, 20], [2, -108, 0, 29], [20, -105, 0.35, 20], [-38, -72, -0.7, 17], [39, -72, 0.7, 17]].forEach(function (q) { tr(q[0], q[1], q[2], function () { part(P('M-7 5L-6 ' + -q[3] * 0.6 + 'L0 ' + -q[3] + 'L6 ' + -q[3] * 0.6 + 'L7 5Z'), '#fff', '#4FBDEB', -2, -12, 24, 2); line('M-1.5 2V' + -q[3] * 0.65, 'rgba(255,255,255,.8)', 1.6); }); });
      else { part(P('M-24 -101Q-18 -119 2 -114Q24 -120 30 -99Q22 -94 16 -101Q8 -94 2 -102Q-6 -94 -11 -102Q-17 -94 -24 -101Z'), '#C6E88A', '#4A8F3C', -4, -112, 34, 2.2); part(P('M-46 -72Q-38 -82 -27 -76Q-32 -66 -40 -68Z'), '#C6E88A', '#4A8F3C', -40, -76, 16, 2); }
    });
  }; }
  K.golem = golem('#F0FBFF', '#7FB6E0', '#4A7FB8', '#3FC4FF', true);
  K.iwagolem = golem('#D9CDBE', '#8E8074', '#5E544C', '#FF7A2E', false);

  K.dragon = function (t, o) {
    var w = Math.sin(t * 2.6), f = Math.sin(t * 5), A = '#FF9A7A', B = '#C2283A', D = '#8E1A33';
    function wing(x, y, s) { tr(x, y, -0.15 + f * 0.22, function () { part(P('M0 6Q-14 -34 -46 -48Q-42 -36 -50 -28Q-38 -24 -40 -12Q-28 -14 -24 0Q-14 -6 0 6Z'), '#FFD98A', '#E8772E', -20, -24, 42); line('M-2 2Q-18 -26 -44 -46M-6 2Q-24 -20 -48 -28M-8 3Q-22 -8 -38 -12', D, 2.2); }, s); }
    c.save(); c.globalAlpha *= 0.9; wing(20, -52, 0.8); c.restore();
    tr(0, 0, 0, function () { var a = w * 5, d = new Path2D(); d.moveTo(-16, -26); d.bezierCurveTo(-38, -4, -58, -2, -60, -24 + a); d.lineTo(-53, -24 + a); d.bezierCurveTo(-50, -16, -38, -20, -20, -44); d.closePath(); part(d, A, B, -28, -26, 40); tr(-57, -26 + a, -0.3, function () { part(P('M-8 2L0 -18L9 2Q0 7 -8 2Z'), '#FFE98A', '#F2A01B', -2, -6, 14, 2); }); });
    [-12, 14].forEach(function (x) { part(P('M' + (x - 11) + ' 0Q' + (x - 14) + ' -18 ' + x + ' -20Q' + (x + 13) + ' -18 ' + (x + 14) + ' 0Z'), A, B, x - 4, -14, 24); line('M' + (x + 2) + ' 0v-4M' + (x + 8) + ' 0v-4', '#FFF3D6', 3); });
    tr(0, w * 1.2, 0, function () {
      var p = P('M-26 -12Q-34 -42 -14 -58Q12 -66 26 -46Q34 -24 24 -10Q0 0 -26 -12Z'); part(p, A, B, -10, -46, 50); var q = P('M-2 -8Q-10 -34 6 -50Q24 -50 28 -36Q30 -18 22 -9Q10 -5 -2 -8Z'); part(q, '#FFF6D8', '#F2C98A', 8, -38, 34, 0); inside(q, function () { line('M-8 -18Q12 -13 32 -19M-8 -27Q12 -22 32 -28M-6 -36Q12 -31 32 -37', 'rgba(190,120,50,.5)', 2); });
      wing(-14, -50, 1);
      [[-20, -52, -0.7], [-26, -38, -1.1], [-27, -24, -1.4]].forEach(function (s) { tr(s[0], s[1], s[2], function () { part(P('M-6 3L0 -11L6 3Z'), '#FFE98A', '#F2A01B', -1, -4, 10, 2); }); });
      tr(22, -32, -0.7 + w * 0.1, function () { part(R(-5, -2, 10, 15, 5), A, B, -2, 1, 14, 2.2); });
      tr(10, -72, w * 0.03, function () {
        [[-13, -18, -0.5], [8, -21, 0.05]].forEach(function (h) { tr(h[0], h[1], h[2], function () { part(P('M-6 4Q-7 -14 -1 -25Q7 -12 7 4Z'), '#FFFBEA', '#D9B87A', -2, -12, 22, 2.2); }); });
        part(P('M-28 -2Q-30 -28 0 -28Q22 -28 27 -10Q42 -8 41 6Q38 17 16 17Q-24 20 -28 -2Z'), A, B, -4, -18, 50); part(P('M8 5Q24 -4 40 1Q41 12 30 16Q12 18 4 14Z'), '#FFC9A8', '#EE8060', 22, 2, 26, 0);
        flat(E(35, -1, 1.8, 2.2), D); flat(E(29, -2, 1.6, 2), D); eye(1, -9, 6, 8.4, '#F2A01B', blink(t, 2.4) || o.hurt); eye(19, -10, 5, 7.8, '#F2A01B', blink(t, 2.4) || o.hurt);
        line('M-7 -20l11 2M25 -20l-9 1', D, 2.6); cheeks(-10, 22, 5, 5); smile(25, 8, 7, !o.hurt); flat(P('M19 9l3 5l3 -4z'), '#fff');
        part(P('M-26 -6L-42 -14L-34 0L-41 8L-25 6Z'), '#FFD98A', '#E8772E', -32, -2, 18, 2.2);
      });
    });
    if (!o.hurt) for (var i = 0; i < 2; i++) { var u = (t * 0.5 + i / 2) % 1; flat(E(54 + u * 12, -74 - u * 20, 2 + u * 5), 'rgba(255,255,255,' + 0.4 * (1 - u) + ')'); }
  };

  K.robo = function (t, o) {
    var w = Math.sin(t * 4); [-10, 11].forEach(function (x, i) { part(R(x - 7, -14, 14, 14 + 0, 4), '#C6D3E6', '#5B6B8A', x - 3, -11, 16); });
    tr(0, w * 1.5, 0, function () {
      [[-25, 1], [25, -1]].forEach(function (q) { tr(q[0], -36, w * 0.3 * q[1], function () { part(R(-5, -3, 10, 20, 5), '#C6D3E6', '#5B6B8A', -2, 0, 16); part(E(0, 18, 6), '#FFE9A8', '#E8961B', -2, 15, 9); }); });
      part(R(-21, -42, 42, 32, 11), '#FFF0B8', '#EE9A1B', -7, -36, 40); part(E(3, -26, 8.5), '#fff', '#9FDCF5', 0, -29, 12, 2); flat(P('M3 -20Q-4 -25 -2 -29Q1 -32 3 -28Q5 -32 8 -29Q10 -25 3 -20Z'), '#FF6A7A');
      line('M0 -80V-89', L, 3.4); part(E(0, -92, 5 + Math.abs(w)), '#FFC0B8', '#E5483B', -2, -94, 8, 2);
      part(R(-30, -82, 60, 42, 15), '#BFE6FF', '#3F86CF', -9, -76, 54); var p = R(-20, -74, 46, 27, 10); flat(p, '#1B2A55'); line(p, L, 2);
      if (blink(t, 1.2)) line('M-10 -62h10M9 -62h10', '#7FF5E0', 3.4); else { flat(E(-5, -62, 5, 6.4), '#7FF5E0'); flat(E(14, -62, 5, 6.4), '#7FF5E0'); flat(E(-3.5, -64.5, 1.8), '#fff'); flat(E(15.5, -64.5, 1.8), '#fff'); }
      line('M0 -53q4.5 4 9 0', '#7FF5E0', 2.4); line('M-20 -77Q-10 -80 2 -79', 'rgba(255,255,255,.8)', 3);
    });
  };
  K.penguin = function (t, o) {
    var w = Math.sin(t * 4); tr(0, 0, w * 0.05, function () {
      [-10, 12].forEach(function (x) { part(P('M' + (x - 10) + ' 0Q' + (x - 8) + ' -9 ' + x + ' -9Q' + (x + 11) + ' -8 ' + (x + 13) + ' 0Z'), '#FFE08A', '#E8901B', x, -7, 13, 2.2); });
      part(P('M-29 -10Q-38 -50 -20 -70Q0 -86 22 -70Q38 -48 30 -10Q0 0 -29 -10Z'), '#6A86C9', '#1F2F66', -10, -62, 60);
      part(P('M-8 -10Q-18 -34 -6 -46Q-14 -64 4 -64Q10 -64 13 -58Q18 -65 26 -60Q32 -52 27 -44Q34 -26 27 -9Q10 -4 -8 -10Z'), '#fff', '#D3E0F2', 6, -42, 46, 0);
      [[-28, 1], [30, -1]].forEach(function (q) { tr(q[0], -42, (0.35 + w * 0.25) * q[1], function () { part(P('M-5 -4Q8 -6 6 12Q3 28 -4 28Q-12 14 -5 -4Z'), '#6A86C9', '#1F2F66', -2, 2, 28, 2.2); }); });
      eye(2, -54, 4.8, 6.4, '#4F8FE8', blink(t) || o.hurt); eye(21, -54, 4.4, 6.4, '#4F8FE8', blink(t) || o.hurt); cheeks(-4, 28, -45, 4.6); part(P('M6 -49Q12 -54 19 -49Q14 -40 6 -49Z'), '#FFE08A', '#E8901B', 11, -50, 9, 1.8);
      part(P('M-27 -39Q2 -30 30 -39L31 -31Q2 -22 -29 -31Z'), '#FF8A78', '#C2283A', -5, -36, 34, 2.2); part(P('M-16 -31L-4 -29L-6 -12L-18 -14Z'), '#FF8A78', '#C2283A', -12, -26, 18, 2.2);
    });
  };
  K.yukidaruma = function (t, o) {
    var w = Math.sin(t * 2.2); part(E(0, -20, 28, 21), '#fff', '#B4CDEB', -9, -30, 44); flat(E(5, -18, 2.6), L); flat(E(6, -8, 2.6), L);
    line('M-24 -28L-42 ' + (-42 + w * 3) + 'M-36 ' + (-37 + w * 2) + 'l-1 -9', '#7A4F2E', 4); line('M25 -28L42 ' + (-44 - w * 3) + 'M36 ' + (-38 - w * 2) + 'l8 1', '#7A4F2E', 4);
    tr(0, 0, w * 0.05, function () { part(E(2, -55, 23, 21), '#fff', '#B4CDEB', -5, -64, 36); eye(3, -58, 4, 5.4, '#5A6A9A', blink(t, 1) || o.hurt); eye(18, -58, 3.8, 5.4, '#5A6A9A', blink(t, 1) || o.hurt); cheeks(-5, 23, -49); part(P('M9 -54L30 -49L10 -48Z'), '#FFC27A', '#EE7A1B', 13, -52, 16, 1.8); smile(9, -44, 4);
      part(P('M-18 -40Q2 -32 22 -40L23 -33Q2 -24 -19 -33Z'), '#8FE0B0', '#1E8F5C', -5, -38, 26, 2.2); part(P('M-17 -68L-15 -88Q2 -94 18 -90L20 -70Q2 -64 -17 -68Z'), '#6A7AA8', '#2A3560', -6, -84, 30); part(E(1, -69, 27, 6), '#6A7AA8', '#2A3560', -8, -72, 30); line('M-16 -75Q2 -70 19 -76', '#FF7A66', 5); });
  };
  K.kitsune = function (t, o) {
    var w = Math.sin(t * 3); tr(-18, -16, w * 0.16, function () { part(P('M4 6Q-26 14 -34 -14Q-34 -38 -16 -44Q-22 -30 -12 -22Q-2 -12 6 -8Z'), '#FFC98A', '#E0701E', -18, -18, 36); part(P('M-34 -18Q-34 -38 -16 -44Q-21 -32 -14 -25L-20 -26L-23 -19L-28 -24Z'), '#fff', '#E3E9F5', -24, -34, 20, 2); });
    [-11, 11].forEach(function (x) { part(R(x - 6, -16, 12, 16, 5), '#8A5A4A', '#4A2C28', x - 2, -12, 14, 2.2); });
    part(P('M-20 -10Q-26 -34 -8 -40L12 -40Q24 -30 20 -10Q0 -2 -20 -10Z'), '#FFC98A', '#E0701E', -6, -32, 34); part(E(5, -20, 10, 12), '#fff', '#F0E3D6', 3, -24, 14, 0);
    tr(3, -56, w * 0.04, function () { [[-17, -12, -0.3], [13, -14, 0.3]].forEach(function (q) { tr(q[0], q[1], q[2], function () { part(P('M-10 4Q-8 -18 0 -24Q9 -18 11 4Z'), '#FFC98A', '#E0701E', -2, -10, 22); flat(P('M-5 2Q-4 -10 0 -15Q5 -10 6 2Z'), '#5E302A'); }); });
      var p = P('M-28 -2Q-28 -24 0 -24Q27 -24 28 -4Q24 14 6 18Q-22 14 -28 -2Z'); part(p, '#FFD39A', '#E67A24', -6, -14, 42); inside(p, function () { flat(P('M-30 4Q-14 -2 -2 10Q6 0 14 6Q22 -2 32 0V22H-30Z'), '#FFF6EC'); });
      line(p, L, 2.4); eye(-6, -3, 4.6, 6.4, '#C2701E', blink(t, 3) || o.hurt); eye(15, -3, 4.4, 6.4, '#C2701E', blink(t, 3) || o.hurt); cheeks(-15, 23, 6); flat(E(6, 7, 3, 2.2), L); line('M2 11q2 2.5 4 0q2 2.5 4 0', L, 2); });
  };
  K.takara = function (t, o) {
    var op = o.open || 0; if (op) { c.save(); c.globalAlpha *= 0.55 * op; for (var i = 0; i < 7; i++) tr(0, -34, -1.2 + i * 0.4 + Math.sin(t) * 0.1, function () { flat(P('M-3 0L-11 -80H11L3 0Z'), '#FFF0A0'); }); c.restore(); }
    tr(0, -34, 0, function () { part(P('M-40 2Q-42 -27 -20 -30H20Q42 -27 40 2Z'), '#D99A5A', '#7A4526', -12, -22, 56); line('M-24 -30Q-28 -12 -27 2M24 -30Q28 -12 27 2', '#F2C230', 7); line('M-14 -24Q0 -28 14 -25', 'rgba(255,255,255,.4)', 3); if (op) flat(E(0, 3, 34, 5), '#FFF3A8'); }, 1, 1 + 0.12 * Math.sin(t * 3) * (op ? 1 : 0.15));
    part(R(-40, -34, 80, 34, 5), '#D08A4A', '#7A4526', -12, -28, 58); line('M-38 -17H38', 'rgba(70,35,20,.45)', 2); [-27, 27].forEach(function (x) { part(R(x - 5, -34, 10, 34, 2), '#FFF0A8', '#D9960F', x - 2, -26, 26, 2); }); part(R(-39, -37, 78, 7, 3), '#FFF0A8', '#D9960F', -10, -36, 46, 2); part(R(-9, -38, 18, 20, 5), '#FFF7CF', '#E0A01B', -3, -34, 18, 2.2); flat(E(0, -29, 3), L); flat(R(-1.5, -29, 3, 7, 1), L);
  };
  var CAP = ['#FF8A8A', '#FFD96A', '#8AE0A0', '#8AC4FF', '#C9A0FF', '#FFB07A'];
  function capsule(col, r) { part(E(0, 0, r), '#fff', '#DCE6F5', -r * 0.3, -r * 0.4, r * 1.5, 1.8); c.save(); c.beginPath(); c.arc(0, 0, r - 0.8, 0, Math.PI); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); line('M' + -r + ' 0h' + 2 * r, L, 1.6); flat(E(-r * 0.35, -r * 0.45, r * 0.26, r * 0.16, -0.6), '#fff'); }
  K.gacha = function (t, o) {
    var s = o.shake ? Math.sin(t * 42) * 2 : 0; tr(s, 0, s * 0.012, function () {
      part(P('M-34 0L-31 -50H31L34 0Z'), '#FF9A88', '#C2283A', -10, -40, 56); part(R(-37, -6, 74, 8, 4), '#FFF0A8', '#D9960F', -12, -4, 48, 2.2);
      var g = E(0, -80, 36, 34); part(g, '#F4FBFF', '#BFDDF5', -10, -92, 54); inside(g, function () { for (var i = 0; i < 15; i++) { var r = Math.floor(i / 5), x = -26 + (i % 5) * 13 + (r % 2) * 6, y = -57 - r * 12 + (o.shake ? Math.sin(t * 30 + i * 2) * 4 : 0); tr(x, y, i * 1.3 + (o.shake ? t * 5 : 0), function () { capsule(CAP[i % 6], 7.4); }); } });
      line(g, L, 2.6); flat(E(-17, -95, 6, 12, 0.6), 'rgba(255,255,255,.8)'); part(R(-26, -120, 52, 11, 5), '#FFF0A8', '#D9960F', -8, -118, 36, 2.2); part(E(0, -124, 6), '#FFC0B8', '#E5483B', -2, -126, 9, 2);
      part(E(-10, -32, 12), '#fff', '#C6D3E6', -13, -36, 16, 2.2); tr(-10, -32, o.shake ? t * 8 : 0, function () { part(R(-10, -3.5, 20, 7, 3), '#FFF0A8', '#D9960F', -3, -2, 14, 2); }); var q = R(9, -36, 18, 20, 5); flat(q, '#4A1A2A'); line(q, L, 2.2);
    });
  };
  function rope(t) { var a = t * 7.5, y = -36 - Math.cos(a) * 58; c.lineCap = 'round'; var d = new Path2D(); d.moveTo(-26, -26); d.bezierCurveTo(-52, y, 54, y, 28, -26); line(d, '#E5483B', 3.4); }
  // 体育：いっしょに うごく（mode）
  function sport(m, t, eq) {
    var j, o = { eq: eq, mode: m, noBob: true, happy: true };
    if (m === 'nawa') { j = Math.max(0, Math.cos(t * 7.5 + Math.PI)) * 0 + Math.max(0, Math.cos(t * 7.5)) * 15; o.armL = 1.0; o.armR = -1.0; if (Math.sin(t * 7.5) > 0) rope(t); tr(0, -j, 0, function () { hero(t, o); }); if (Math.sin(t * 7.5) <= 0) rope(t); }
    else if (m === 'board') { j = Math.sin(t * 2.2) * 0.13; part(E(j * 60, -7, 8), '#fff', '#C98A4A', j * 60 - 2, -10, 12); tr(0, -15, j, function () { part(R(-38, -3, 76, 6, 3), '#FFD98A', '#D9701E', -10, -3, 50, 2.2); tr(0, -3, -j * 1.4, function () { o.armL = 1.7 + j * 2; o.armR = -1.7 + j * 2; hero(t, o); }); }); }
    else if (m === 'kaeru') { j = (t * 0.9) % 1; var up = j < 0.35 ? 0 : Math.sin((j - 0.35) / 0.65 * Math.PI), sq = j < 0.35 ? Math.sin(j / 0.35 * Math.PI) * 0.24 : -0.06; o.armL = up ? 2.4 : 0.2; o.armR = up ? -2.4 : -0.2; tr(0, -up * 36, 0, function () { hero(t, o); }, 1 + sq * 0.5, 1 - sq); }
    else if (m === 'ball') { j = (t * 0.7) % 1; o.armL = j < 0.3 ? 0.5 + j / 0.3 * 2.2 : j < 0.42 ? 2.7 + (j - 0.3) / 0.12 * 2.2 : 5 + (j - 0.42) / 0.58 * 1.78; hero(t, o); var bx, by; if (j < 0.36) { var a = o.armL; bx = -13 - Math.sin(a) * 20; by = -36 + Math.cos(a) * 20; } else { var u = (j - 0.36) / 0.64; bx = 5 + u * 150; by = -52 - Math.sin(u * 3.1) * 34 + u * 34; } part(E(bx, by, 8), '#fff', '#F2A01B', bx - 3, by - 3, 12, 2); }
    else if (m === 'jitensha') { [-30, 32].forEach(function (x) { line(E(x, -15, 14), L, 5); line(E(x, -15, 14), '#6A7AA8', 2.4); tr(x, -15, t * 6, function () { line('M-13 0H13M0 -13V13', '#B9C6DC', 1.4); }); }); line('M-30 -15L-10 -36H20L32 -15M-10 -36L4 -14L20 -36M20 -36L18 -46H28M4 -14H-30', L, 7); line('M-30 -15L-10 -36H20L32 -15M-10 -36L4 -14L20 -36M20 -36L18 -46H28M4 -14H-30', '#FF7A55', 4); o.run = true; o.armL = -0.9; o.armR = -1.1; o.eq = Object.assign({}, eq, { boushi: null }); tr(-2, -20 + Math.sin(t * 8), 0.04, function () { hero(t, o); part(P('M-27 -72Q-26 -100 2 -100Q28 -99 29 -74Q2 -82 -27 -72Z'), '#BFF0FF', '#2F7BE0', -6, -94, 40); line('M-16 -92Q-14 -84 -15 -78M2 -98V-81M19 -93Q18 -86 19 -79', '#1F4F9E', 2.6); }); }
    else if (m === 'kaidan') {
      j = (t * 0.32) % 2; var dn = j > 1, q = (dn ? 2 - j : j) * 4, st0 = Math.min(3, Math.floor(q)), f0 = q - st0, k0;
      for (k0 = 4; k0 >= 1; k0--) part(R(-62 + k0 * 24, -k0 * 11, 126 - k0 * 24, 12, 2), '#FFE3B0', '#B9763A', -40 + k0 * 24, -k0 * 11, 60, 2.2);
      line('M66 0V-84M-30 -46L66 -84', '#8A5A33', 4); o.run = true; o.armL = Math.sin(t * 9) * 0.7; o.armR = -Math.sin(t * 9) * 0.7;
      tr(-52 + q * 24, -(st0 + Math.min(1, f0 * 1.8)) * 11 - Math.sin(f0 * Math.PI) * 4, 0, function () { hero(t, o); }, dn ? -0.82 : 0.82, 0.82); }
    else if (m === 'sakadachi') { j = Math.sin(t * 3); o.armL = 2.7 + j * 0.2; o.armR = -2.7 + j * 0.2; tr(Math.sin(t * 0.9) * 16, -101 - Math.abs(j) * 2, Math.PI + j * 0.05, function () { hero(t, o); }); }
    else if (m === 'youtube') { tr(48, -34, 0, function () { part(R(-32, -24, 64, 42, 6), '#5A6486', '#1F2A44', -14, -16, 60); flat(R(-27, -19, 54, 32, 3), '#BFE6FF'); part(E(0, -3, 11), '#fff', '#D7E4F5', -3, -6, 14, 1.8); flat(P('M-4 -9L7 -3L-4 3Z'), '#2F7BE0'); line('M-12 34L-6 19M12 34L6 19', L, 4); }); j = Math.sin(t * 5); o.armL = 1.6 + j; o.armR = -1.6 + j; tr(-22, -Math.abs(j) * 9, j * 0.08, function () { hero(t, o); }); }
    else if (m === 'kouen') { o.run = true; o.armL = Math.sin(t * 11) * 0.9; o.armR = -Math.sin(t * 11) * 0.9; tr(0, -Math.abs(Math.sin(t * 11)) * 5, 0.05, function () { hero(t, o); }); }
    else { j = Math.sin(t * 1.3); o.armL = 2.9; o.armR = -2.9; o.shut = Math.abs(j) > 0.6; tr(0, 0, j * 0.16, function () { hero(t, o); }); }
  }
  function use(ctx, fn) { c = ctx; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; fn(); c.restore(); }
  window.Chara = {
    kinds: K, has: function (k) { return !!K[k]; },
    hero: function (ctx, t, o) { use(ctx, function () { if (o.sport) sport(o.sport, t, o.eq || {}); else hero(t, o); }); },
    draw: function (ctx, k, t, o) { use(ctx, function () { (K[k] || K.slime)(t, o || {}); }); },
    capsule: function (ctx, r, i) { use(ctx, function () { capsule(CAP[i % 6], r); }); },
    fx: function (ctx, id, x, y, r, col, a) { use(ctx, function () { c.translate(x, y); c.rotate(a || 0);
      if (id === 'hanabira') { for (var i = 0; i < 5; i++) tr(0, 0, i * 1.257, function () { flat(E(0, -r * 0.6, r * 0.36, r * 0.52), ['#FF9AB8', '#FFC9DA', '#FFE27A', '#fff'][col]); }); flat(E(0, 0, r * 0.28), '#F2A01B'); }
      else if (id === 'onpu') { c.lineCap = 'round'; flat(E(-r * 0.3, r * 0.5, r * 0.45, r * 0.34, -0.3), ['#7A4FC4', '#2F7BE0', '#E0508A', '#2E9E5A'][col]); line('M' + r * 0.1 + ' ' + r * 0.4 + 'V' + -r * 0.9 + 'q' + r * 0.2 + ' ' + r * 0.4 + ' ' + r * 0.7 + ' ' + r * 0.5, ['#7A4FC4', '#2F7BE0', '#E0508A', '#2E9E5A'][col], Math.max(2, r * 0.22)); }
      else if (id === 'kessho') { for (var j = 0; j < 3; j++) tr(0, 0, j * Math.PI / 3, function () { line('M0 ' + -r + 'V' + r + 'M' + -r * 0.35 + ' ' + -r * 0.85 + 'L0 ' + -r * 0.5 + 'L' + r * 0.35 + ' ' + -r * 0.85 + 'M' + -r * 0.35 + ' ' + r * 0.85 + 'L0 ' + r * 0.5 + 'L' + r * 0.35 + ' ' + r * 0.85, ['#4FBDEB', '#8FE0FF', '#fff', '#6FA8F5'][col], Math.max(1.6, r * 0.16)); }); }
      else star(0, 0, r, ['#FFE27A', '#FF9A4A', '#fff', '#8FE0FF'][col]); }); },
    // どうぐの 小さい絵（s×s）
    icon: function (cv, slot, id, eq) { var s = cv.width, x = cv.getContext('2d'); x.clearRect(0, 0, s, s); x.save(); x.scale(s / 100, s / 100);
      if (slot === 'pet') { var k = id === 'dragon' ? 0.66 : 0.86; x.translate(id === 'dragon' ? 52 : 50, 94); x.scale(k, k); Chara.draw(x, id, 0.5); }
      else if (slot === 'ken') { x.translate(30, 78); x.rotate(0.7); x.scale(1.25, 1.25); use(x, function () { sword(id, 0.4); }); }
      else if (slot === 'fx') { [[34, 38, 20, 0], [68, 30, 14, 1], [66, 68, 19, 3], [30, 74, 12, 1]].forEach(function (q) { Chara.fx(x, id, q[0], q[1], q[2], q[3], 0.2); }); }
      else { var e = {}; e[slot] = id; x.translate(slot === 'muff' ? 58 : 50, slot === 'muff' ? 112 : 122); x.scale(slot === 'muff' ? 1.05 : 0.98, slot === 'muff' ? 1.05 : 0.98); Chara.hero(x, slot === 'muff' ? 2.2 : 0.5, { eq: e, mode: 'x', noBob: true }); }
      x.restore(); }
  };
})();
