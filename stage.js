/* たたかいの ぶたい（canvas）。背景は 大きさごとに 1回だけ描いて使い回す。絵は すべて自作の図形 */
(function () {
  'use strict';
  var cv = document.getElementById('stage'), c = cv.getContext('2d'), Ch = window.Chara, F = 'px "Hiragino Maru Gothic ProN",sans-serif';
  var T0 = performance.now(), snow = [], fx = [], W = 1, H = 1, last = 0, back = null, backKey = '';
  for (var i = 0; i < 60; i++) snow.push([Math.random(), Math.random(), Math.random(), Math.random() * 7]);
  var st = { bg: 0, eve: false, foe: null, hero: { act: 0, eq: {}, sport: null, happy: 0 }, hide: false, pets: [], cap: null };

  /* ---------- 背景 ---------- */
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function lg(b, y0, y1, a) { var g = b.createLinearGradient(0, y0, 0, y1); a.forEach(function (v, i) { g.addColorStop(i / (a.length - 1), v); }); return g; }
  function glow(b, x, y, r, col) { var g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); }
  function ridge(b, y, amp, f, ph) { b.beginPath(); b.moveTo(0, H); for (var i = 0; i <= 60; i++) { var u = i / 60 * f + ph; b.lineTo(W * i / 60, y - amp * (0.5 + 0.5 * Math.sin(u)) - amp * 0.35 * Math.sin(u * 2.3 + 1)); } b.lineTo(W, H); b.closePath(); }
  function mount(b, x, y, w, h, cols, cap) {
    b.beginPath(); b.moveTo(x - w, y); b.lineTo(x - w * 0.12, y - h); b.lineTo(x + w * 0.1, y - h * 0.97); b.lineTo(x + w, y); b.closePath(); b.fillStyle = lg(b, y - h, y, [cols[0], cols[1]]); b.fill();
    b.beginPath(); b.moveTo(x + w * 0.02, y - h); b.lineTo(x + w * 0.1, y - h * 0.97); b.lineTo(x + w, y); b.lineTo(x + w * 0.16, y); b.closePath(); b.fillStyle = 'rgba(20,30,80,.13)'; b.fill();
    if (cap) { b.beginPath(); b.moveTo(x - w * 0.12, y - h); b.lineTo(x + w * 0.1, y - h * 0.97); b.lineTo(x + w * 0.4, y - h * 0.63); b.lineTo(x + w * 0.24, y - h * 0.68); b.lineTo(x + w * 0.12, y - h * 0.56); b.lineTo(x - w * 0.02, y - h * 0.7); b.lineTo(x - w * 0.18, y - h * 0.58); b.lineTo(x - w * 0.26, y - h * 0.69); b.lineTo(x - w * 0.42, y - h * 0.64); b.closePath(); b.fillStyle = cap; b.fill(); }
  }
  function tree(b, x, y, s, dark, tint) {
    b.save(); b.translate(x, y); b.scale(s, s); b.fillStyle = 'rgba(40,60,110,.16)'; b.beginPath(); b.ellipse(6, 1, 26, 5, 0, 0, 7); b.fill();
    b.fillStyle = '#6B4A36'; b.fillRect(-4, -14, 8, 15);
    for (var q = 2; q >= 0; q--) { var w = 13 + q * 7, t = -72 + q * 18, d = -38 + q * 14, g = b.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, tint[0]); g.addColorStop(1, tint[1]);
      b.beginPath(); b.moveTo(0, t); b.quadraticCurveTo(w * 0.5, d - 12, w, d); b.quadraticCurveTo(w * 0.6, d + 5, w * 0.33, d + 1); b.quadraticCurveTo(0, d + 8, -w * 0.33, d + 1); b.quadraticCurveTo(-w * 0.6, d + 5, -w, d); b.quadraticCurveTo(-w * 0.5, d - 12, 0, t); b.fillStyle = g; b.fill();
      b.beginPath(); b.moveTo(0, t - 1); b.quadraticCurveTo(w * 0.42, d - 15, w * 0.72, d - 7); b.quadraticCurveTo(w * 0.4, d - 9, w * 0.25, d - 3); b.quadraticCurveTo(w * 0.05, d - 14, -w * 0.2, d - 5); b.quadraticCurveTo(-w * 0.4, d - 11, -w * 0.76, d - 5); b.quadraticCurveTo(-w * 0.42, d - 15, 0, t - 1); b.fillStyle = dark ? '#C9D3F2' : '#fff'; b.fill(); }
    b.restore();
  }
  function crystal(b, x, y, s, col, up) { b.save(); b.translate(x, y); b.scale(s, up ? s : -s); [[-13, 34, 8, -0.25], [12, 28, 7, 0.28], [0, 54, 10, 0]].forEach(function (q) { b.save(); b.translate(q[0], 0); b.rotate(q[3]); b.beginPath(); b.moveTo(-q[2], 4); b.lineTo(-q[2], -q[1] * 0.7); b.lineTo(0, -q[1]); b.lineTo(q[2], -q[1] * 0.7); b.lineTo(q[2], 4); b.closePath(); b.fillStyle = lg(b, -q[1], 4, [col[0], col[1]]); b.fill(); b.beginPath(); b.moveTo(-q[2], 4); b.lineTo(-q[2], -q[1] * 0.7); b.lineTo(0, -q[1]); b.lineTo(-q[2] * 0.2, 4); b.closePath(); b.fillStyle = 'rgba(255,255,255,.35)'; b.fill(); b.restore(); }); b.restore(); }
  function paint(b) {
    var n = st.bg, e = st.eve, r = rnd(11 + n * 7), gy = H * 0.8, i, u = H / 200;
    if (n < 2) {
      b.fillStyle = lg(b, 0, gy, e ? ['#1B2354', '#4B4A92', '#C77FA6', '#FFC49A'] : ['#5FAEEB', '#A9D8F7', '#F3FAFF']); b.fillRect(0, 0, W, H);
      if (e) { b.fillStyle = '#fff'; for (i = 0; i < 46; i++) { b.globalAlpha = 0.3 + r() * 0.6; b.beginPath(); b.arc(r() * W, r() * H * 0.42, 0.6 + r() * 1.3, 0, 7); b.fill(); } b.globalAlpha = 1; glow(b, W * 0.86, H * 0.24, H * 0.34, 'rgba(255,244,200,.5)'); b.fillStyle = '#FFF4CF'; b.beginPath(); b.arc(W * 0.86, H * 0.24, 17 * u, 0, 7); b.fill(); b.fillStyle = 'rgba(230,205,150,.5)'; b.beginPath(); b.arc(W * 0.86 - 5 * u, H * 0.22, 4 * u, 0, 7); b.arc(W * 0.86 + 6 * u, H * 0.27, 3 * u, 0, 7); b.fill(); }
      else { glow(b, W * 0.12, H * 0.16, H * 0.6, 'rgba(255,250,215,.95)'); for (i = 0; i < 5; i++) { var x = W * (0.1 + i * 0.21 + r() * 0.06), y = H * (0.12 + r() * 0.2), s = (0.7 + r() * 0.7) * u; b.fillStyle = 'rgba(255,255,255,.82)'; [[0, 0, 24, 9], [-15, 3, 15, 7], [14, 3, 17, 7], [-3, -7, 13, 9]].forEach(function (q) { b.beginPath(); b.ellipse(x + q[0] * s, y + q[1] * s, q[2] * s, q[3] * s, 0, 0, 7); b.fill(); }); } }
      var mc = e ? ['#5B5698', '#8D7DB2'] : ['#86B3E0', '#C4DEF4'];
      for (i = 0; i < 5; i++) mount(b, W * (0.04 + i * 0.24), gy, W * 0.2, H * (0.38 + (i * 37 % 10) / 55), mc, e ? '#D9CFEF' : '#fff');
      ridge(b, H * 0.71, H * 0.1, 7, 1); b.fillStyle = lg(b, H * 0.55, gy, e ? ['#8E89C6', '#A9A3D8'] : ['#D3E8F8', '#E9F5FE']); b.fill();
      for (i = 0; i < 11; i++) tree(b, W * (i / 10 + (r() - 0.5) * 0.05), H * (0.69 + r() * 0.03), u * (0.5 + r() * 0.15), e, e ? ['#4F6A94', '#354873'] : ['#7DB7A2', '#4F917F']);
      ridge(b, H * 0.77, H * 0.045, 5, 3); b.fillStyle = lg(b, H * 0.7, H, e ? ['#B9B5E6', '#8D8ACB'] : ['#FFFFFF', '#D8E9F8']); b.fill();
      [[0.02, 0.83, 1.15], [0.11, 0.79, 0.85], [0.92, 0.8, 0.95], [0.995, 0.86, 1.3], [0.54, 0.775, 0.6]].forEach(function (q) { tree(b, W * q[0], H * q[1], u * q[2], e, e ? ['#3F6F80', '#28456B'] : ['#4FA57F', '#25705F']); });
    } else if (n === 2) {
      b.fillStyle = lg(b, 0, H, e ? ['#17123F', '#3A2C78', '#6A4FB0'] : ['#1B2B63', '#2F5FA8', '#7CC4EC']); b.fillRect(0, 0, W, H);
      glow(b, W * 0.5, H * 0.6, H * 0.85, e ? 'rgba(200,150,255,.55)' : 'rgba(170,240,255,.7)');
      [[0.62, 0.2, '#22407F', '#2A1E63'], [0.5, 0.1, '#1A2F66', '#1D144D']].forEach(function (q, k) { b.fillStyle = e ? q[3] : q[2]; b.beginPath(); b.moveTo(0, 0); for (i = 0; i <= 24; i++) { var x = W * i / 24, d = Math.abs(i / 24 - 0.5) * 2; b.lineTo(x, H * (q[1] + d * d * q[0] + (i % 2 ? 0.1 : 0) * (k ? 1 : 0.6))); } b.lineTo(W, 0); b.closePath(); b.fill(); });
      for (i = 0; i < 13; i++) { var ix = W * (i / 12), il = H * (0.1 + r() * 0.18), iw = 7 * u; b.beginPath(); b.moveTo(ix - iw, 0); b.lineTo(ix + iw, 0); b.lineTo(ix + 1, il); b.closePath(); b.fillStyle = lg(b, 0, il, e ? ['#7F68C9', '#E9DCFF'] : ['#6FA8E0', '#EAFBFF']); b.fill(); }
      ridge(b, H * 0.78, H * 0.05, 6, 2); b.fillStyle = lg(b, H * 0.7, H, e ? ['#B9A2EC', '#6A54B0'] : ['#CFF0FF', '#7FB6E4']); b.fill();
      b.strokeStyle = 'rgba(255,255,255,.4)'; b.lineWidth = 2; for (i = 0; i < 7; i++) { var lx = r() * W, ly = H * (0.84 + r() * 0.13); b.beginPath(); b.moveTo(lx, ly); b.lineTo(lx + 40 * u * (0.5 + r()), ly - 3); b.stroke(); }
      var cc = e ? ['#FFE0FF', '#A56BE8'] : ['#F2FDFF', '#4FB3EB']; [[0.04, 0.86, 1.25], [0.14, 0.8, 0.7], [0.5, 0.79, 0.6], [0.9, 0.8, 0.85], [0.98, 0.88, 1.4]].forEach(function (q) { glow(b, W * q[0], H * q[1] - 25 * u, 60 * u, e ? 'rgba(230,170,255,.4)' : 'rgba(190,245,255,.5)'); crystal(b, W * q[0], H * q[1], u * q[2], cc, true); });
    } else {
      b.fillStyle = lg(b, 0, H, e ? ['#150F33', '#4A2050', '#B2453F'] : ['#4A2B63', '#C75B52', '#FFC27A']); b.fillRect(0, 0, W, H);
      var vx = W * 0.5, vy = H * 0.3; glow(b, vx, vy, H * 0.55, 'rgba(255,190,90,.75)');
      for (i = 0; i < 4; i++) mount(b, W * (0.08 + i * 0.28), gy, W * 0.2, H * (0.3 + (i % 2) * 0.1), e ? ['#3D2148', '#5B2F50'] : ['#7B4263', '#A65660']);
      b.beginPath(); b.moveTo(vx - W * 0.27, gy); b.quadraticCurveTo(vx - W * 0.09, H * 0.55, vx - 28 * u, vy); b.lineTo(vx + 28 * u, vy); b.quadraticCurveTo(vx + W * 0.09, H * 0.55, vx + W * 0.27, gy); b.closePath(); b.fillStyle = lg(b, vy, gy, e ? ['#4F2A3A', '#2E1A2C'] : ['#77404A', '#4A2A3A']); b.fill();
      b.fillStyle = '#FFD36B'; b.beginPath(); b.ellipse(vx, vy, 28 * u, 5 * u, 0, 0, 7); b.fill(); b.strokeStyle = '#FF8A3D'; b.lineWidth = 5 * u; b.lineCap = 'round'; b.lineJoin = 'round'; [[-12, -22, -14], [8, 16, 34]].forEach(function (q) { b.beginPath(); b.moveTo(vx + q[0] * u, vy + 2); b.quadraticCurveTo(vx + q[1] * u, vy + 30 * u, vx + q[2] * u, vy + 62 * u); b.stroke(); }); b.strokeStyle = '#FFE08A'; b.lineWidth = 2 * u; b.stroke();
      ridge(b, H * 0.77, H * 0.05, 6, 4); b.fillStyle = lg(b, H * 0.7, H, e ? ['#5A3148', '#2F1A30'] : ['#8E4F52', '#5A3040']); b.fill();
      for (i = 0; i < 9; i++) { var rx = W * (i < 4 ? r() * 0.16 : i < 8 ? 0.86 + r() * 0.15 : 0.52), ry = H * (0.8 + r() * 0.12), rs = (9 + r() * 14) * u; b.beginPath(); b.moveTo(rx - rs, ry); b.lineTo(rx - rs * 0.6, ry - rs * 0.9); b.lineTo(rx + rs * 0.2, ry - rs * 1.2); b.lineTo(rx + rs, ry); b.closePath(); b.fillStyle = '#3C2233'; b.fill(); b.beginPath(); b.moveTo(rx - rs * 0.6, ry - rs * 0.9); b.lineTo(rx + rs * 0.2, ry - rs * 1.2); b.lineTo(rx, ry); b.closePath(); b.fillStyle = 'rgba(255,190,140,.25)'; b.fill(); }
      b.strokeStyle = '#FF9A4A'; b.lineWidth = 2.4 * u; for (i = 0; i < 4; i++) { var qx = W * (0.15 + i * 0.22); b.beginPath(); b.moveTo(qx, H * 0.95); b.lineTo(qx + 16 * u, H * 0.925); b.lineTo(qx + 30 * u, H * 0.955); b.lineTo(qx + 48 * u, H * 0.935); b.stroke(); }
    }
  }

  /* ---------- まいコマ ---------- */
  function shadow(x, y, r) { c.beginPath(); c.ellipse(x, y, r, r * 0.2, 0, 0, 7); c.fillStyle = 'rgba(20,30,70,.24)'; c.fill(); }
  function at(x, y, s, flip, fn) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); fn(); c.restore(); }
  function ease(u) { return u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); }
  function text(s, x, y, size, col) { c.font = 'bold ' + size + F; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = '#13203F'; c.strokeText(s, x, y); c.fillStyle = col || '#fff'; c.fillText(s, x, y); }

  function frame(now) {
    requestAnimationFrame(frame); if (st.hide || document.hidden || now - last < 30) return;
    var dt = Math.min(0.06, Math.max(0, (now - last) / 1000)); last = now;
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; if (!W || !H) return;
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    var key = [pw, ph, st.bg, st.eve].join(); if (key !== backKey) { backKey = key; back = back || document.createElement('canvas'); back.width = pw; back.height = ph; var b = back.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); paint(b); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var t = (now - T0) / 1000, gy = H * 0.9, s = Math.min(H / 165, W / 330), h = st.hero, f = st.foe, i;

    // ゆうしゃ と なかま
    var hx = W * (f ? 0.27 : 0.45), dash = 0, a = 0;
    if (h.act) { a = (now - h.act) / 620; if (a >= 1) { h.act = 0; a = 0; } else dash = a < 0.35 ? ease(a / 0.35) : a < 0.6 ? 1 : 1 - ease((a - 0.6) / 0.4); }
    var x = hx + dash * (W * 0.72 - hx - 62 * s), hop = a ? Math.sin(Math.min(1, a / 0.35) * Math.PI) * 14 * s : 0;
    st.pets.forEach(function (p, i) { var px = hx - (68 + i * 60) * s, ps = s * (p === 'dragon' ? 0.5 : 0.62), j = h.happy > now ? Math.abs(Math.sin(t * 8 + i)) * 12 * s : Math.abs(Math.sin(t * 2.6 + i)) * 3 * s; shadow(px, gy + 3 * s, 24 * ps * 1.3); at(px, gy + 3 * s - j, ps, false, function () { Ch.draw(c, p, t + i, {}); }); });
    var jy = h.happy > now && !h.sport ? Math.abs(Math.sin((h.happy - now) / 130)) * 16 * s : 0;
    shadow(x, gy, 26 * s); at(x, gy - hop - jy, s, false, function () { Ch.hero(c, t, { act: a > 0.3 ? (a - 0.3) / 0.7 : a * 0.2, eq: h.eq, happy: h.happy > now, sport: h.sport, run: a > 0 && a < 0.35 }); });

    // まもの・たからばこ・ガチャ
    if (f) {
      if (f.friend || f.hp > 0) f.show += (1 - f.show) * Math.min(1, dt * 7); else if (now > f.dead) f.show = Math.max(0, f.show - dt * 2.6);
      f.shake = Math.max(0, f.shake - dt * 2.6); f.open += ((f.wantOpen ? 1 : 0) - f.open) * Math.min(1, dt * 5);
      var fs = s * f.size * (0.6 + 0.4 * f.show), x0 = W * (f.kind === 'gacha' ? 0.6 : 0.72) + Math.sin(now / 20) * f.shake * 9 + f.shake * 10 * s, low = f.hp <= 0 && !f.friend;
      c.globalAlpha = Math.min(1, f.show * 1.4); shadow(x0, gy, 32 * fs);
      at(x0, gy - (low ? (1 - f.show) * 34 * s : 0), fs, !f.friend, function () { if (low) c.rotate((1 - f.show) * -0.5); Ch.draw(c, f.kind, t, { hurt: f.shake > 0.25 || low, open: f.open, shake: f.roll }); }); c.globalAlpha = 1;
      if (f.max && !low) {
        var bw = Math.min(230, W * 0.34), bx = W * 0.72 - bw / 2; f.bar += (f.hp - f.bar) * Math.min(1, dt * 9);
        c.fillStyle = 'rgba(19,32,63,.88)'; c.beginPath(); c.roundRect ? c.roundRect(bx - 8, 8, bw + 16, 42, 12) : c.rect(bx - 8, 8, bw + 16, 42); c.fill(); c.fillStyle = '#fff'; c.font = 'bold ' + (W < 500 ? 12 : 15) + F; c.textAlign = 'center'; c.fillText(f.name, W * 0.72, 26);
        c.fillStyle = '#46527A'; c.fillRect(bx, 34, bw, 9); c.fillStyle = f.hp / f.max > 0.34 ? '#5BD07A' : '#FFB53D'; c.fillRect(bx, 34, bw * f.bar / f.max, 9); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(bx, 34, bw * f.bar / f.max, 3); c.fillStyle = '#13203F'; for (i = 1; i < f.max; i++) c.fillRect(bx + i * bw / f.max - 1, 34, 2, 9);
      }
    }
    // カプセル
    var cp = st.cap;
    if (cp) { var u = (now - cp.t0) / 1000, gx = W * 0.6, cr = 15 * s; if (u > 0) { var k = Math.min(1, u / 0.75), cx = gx + 14 * s - k * 66 * s, cy = gy - 26 * s + Math.min(1, k * 2) * (26 * s - cr) - Math.abs(Math.sin(Math.max(0, k - 0.5) * 2 * Math.PI)) * 14 * s; if (k >= 1) cy -= 0; at(cx, cy, s, false, function () { c.rotate(-k * 6.28 + (k >= 1 ? Math.sin(u * 30) * 0.12 : 0)); Ch.capsule(c, 15, cp.i); }); } }
    // 雪・火のこ
    var lava = st.bg === 3; snow.forEach(function (p, i) { if (lava && i > 30) return; p[1] += (lava ? -1 : 1) * (0.05 + p[2] * 0.09) * dt; if (p[1] > 1) p[1] = 0; if (p[1] < 0) p[1] = 1; var q = 1 + p[2] * 2.6; c.globalAlpha = 0.45 + p[2] * 0.5; c.fillStyle = lava ? (i % 2 ? '#FFB45A' : '#FF7A45') : '#fff'; c.beginPath(); c.arc((p[0] + Math.sin(t * 0.8 + p[3]) * 0.012) * W, p[1] * H, lava ? q * 0.7 : q, 0, 7); c.fill(); }); c.globalAlpha = 1;
    // 効果
    for (i = fx.length - 1; i >= 0; i--) {
      var p = fx[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.d) { fx.splice(i, 1); continue; } var v = p.t / p.d; c.globalAlpha = 1 - v * v;
      if (p.txt) text(p.txt, Math.max(90, Math.min(W - 90, p.x * W)), p.y * H - ease(v * 2) * 22 * s, 21 * Math.max(1, Math.min(1.9, s)) * (v < 0.15 ? 0.6 + v * 3.4 : 1.1), p.col);
      else if (p.ring) { c.strokeStyle = '#fff'; c.lineWidth = 7 * s * (1 - v); c.beginPath(); c.arc(p.x * W, p.y * H, (12 + 46 * ease(v)) * s, 0, 7); c.stroke(); }
      else if (p.puff) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(p.x * W + p.vx * v * s, p.y * H + p.vy * v * s, p.r * s * (0.5 + v), 0, 7); c.fill(); }
      else Ch.fx(c, p.id, p.x * W + p.vx * p.t * s, p.y * H + (p.vy * p.t + 130 * p.t * p.t) * s, p.r * s * 0.62, p.col, p.rot + p.t * 4);
      c.globalAlpha = 1;
    }
  }
  function burst(x, y, n, delay) { for (var i = 0; i < n; i++) { var a = Math.random() * 7, v = 30 + Math.random() * 100; fx.push({ x: x, y: y, id: st.hero.eq.fx || 'hoshi', vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 7 + Math.random() * 11, rot: a, t: -(delay || 0), d: 0.7 + Math.random() * 0.5, col: i % 4 }); } }
  function puff(x, y) { for (var i = 0; i < 9; i++) { var a = i * 0.7; fx.push({ x: x, y: y, puff: 1, vx: Math.cos(a) * 42, vy: Math.sin(a) * 28 - 14, r: 9 + (i % 3) * 5, t: -0.75, d: 0.7 }); } }
  window.Stage = {
    st: st,
    bg: function (n, eve) { st.bg = n; st.eve = !!eve; },
    off: function (b) { st.hide = b; if (b) fx.length = 0; cv.classList.toggle('off', b); },
    foe: function (f) { st.cap = null; st.foe = f ? { kind: f.kind, name: f.name, hp: f.hp, max: f.hp, bar: f.hp, size: f.size || 1, show: 0, shake: 0, open: 0, wantOpen: false, friend: f.friend, dead: 0, roll: 0 } : null; },
    sport: function (m) { st.hero.sport = m || null; },
    clear: function () { fx.length = 0; st.hero.act = 0; st.hero.happy = 0; st.hero.sport = null; st.cap = null; },
    attack: function () {
      var f = st.foe, now = performance.now(); st.hero.act = now; if (!f) return; f.hp--; var fin = f.hp <= 0;
      setTimeout(function () { if (st.foe === f) f.shake = 1; }, 240); f.dead = now + 900;
      fx.push({ x: 0.72, y: 0.62, ring: 1, t: -0.24, d: 0.35 }); burst(0.72, 0.62, fin ? 22 : 12, 0.24); if (fin) puff(0.72, 0.68);
      fx = fx.filter(function (e) { return !e.txt; }); fx.push({ x: 0.72, y: 0.5, txt: fin ? 'スーパー ヒット！' : 'ヒット！', col: fin ? '#FFE27A' : '#fff', t: -0.24, d: 1 });
    },
    cheer: function () { st.hero.happy = performance.now() + 1500; burst(st.foe ? 0.3 : 0.45, 0.45, 26); },
    open: function () { if (st.foe) st.foe.wantOpen = true; burst(0.72, 0.55, 24, 0.2); },
    say: function (t) { fx.push({ x: 0.5, y: 0.34, txt: t, col: '#FFE27A', t: 0, d: 0.75 }); },
    gacha: function (i, done) { var f = st.foe; if (!f) return; st.cap = null; f.roll = 1; setTimeout(function () { if (st.foe !== f) return; f.roll = 0; st.cap = { i: i, t0: performance.now() }; setTimeout(function () { if (st.foe !== f) return; st.cap = null; burst(0.45, 0.72, 30); done(); }, 1500); }, 1100); }
  };
  frame(performance.now() + 100); last = 0;
})();
