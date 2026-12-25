/* たたかいの ぶたい（canvas）。キャラの絵は 自作の図形 */
(function () {
  'use strict';
  var cv = document.getElementById('stage'), c = cv.getContext('2d'), D = window.HBDrawers;
  var T0 = performance.now(), snow = [], fx = [], W = 1, H = 1, last = 0;
  for (var i = 0; i < 46; i++) snow.push([Math.random(), Math.random(), 1.5 + Math.random() * 3, 0.03 + Math.random() * 0.05]);
  var SKY = { 0: ['#8EC5F2', '#EAF5FF', '#FFFFFF', '#CFE3F5'], 1: ['#8EC5F2', '#EAF5FF', '#FFFFFF', '#BFE0C8'], 2: ['#2A2850', '#5C5790', '#8B86B8', '#3E3A6B'], 3: ['#3B1F4A', '#D9694A', '#6B3A3A', '#4A2632'] };
  var st = { bg: 0, foe: null, hero: { x: 0, pose: 0, eq: {} }, hide: false, pets: [] };

  function star(c, x, y, r, col) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }
  function hero(pose, eq) {
    D.yuusha(c, pose);
    c.lineWidth = 2.5; c.strokeStyle = '#2B3140'; c.lineJoin = 'round';
    if (eq.ken) {
      var col = { honoo: ['#FF7A2E', '#FFE27A'], koori: ['#6FD3FF', '#E8FAFF'] }[eq.ken];
      c.save(); c.translate(-14, 4); c.rotate(pose ? 0.5 : -0.5);
      c.beginPath(); c.moveTo(-6, -8); c.lineTo(-7, -44); c.lineTo(0, -60); c.lineTo(7, -44); c.lineTo(6, -8); c.closePath(); c.fillStyle = col[0]; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-2, -12); c.lineTo(-2, -42); c.lineTo(0, -50); c.lineTo(2, -42); c.lineTo(2, -12); c.closePath(); c.fillStyle = col[1]; c.fill(); c.restore();
    }
    if (eq.boushi === 'santa') {
      c.beginPath(); c.moveTo(-15, -38); c.quadraticCurveTo(-10, -66, -26, -58); c.quadraticCurveTo(-4, -80, 19, -38); c.closePath(); c.fillStyle = '#E5483B'; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(2, -37, 20, 6, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.arc(-26, -57, 6, 0, 7); c.fill(); c.stroke();
    } else if (eq.boushi === 'oukan') {
      c.beginPath(); c.moveTo(-15, -36); c.lineTo(-18, -60); c.lineTo(-7, -49); c.lineTo(2, -66); c.lineTo(11, -49); c.lineTo(22, -60); c.lineTo(19, -36); c.closePath(); c.fillStyle = '#F2C230'; c.fill(); c.stroke();
      c.beginPath(); c.arc(2, -43, 4, 0, 7); c.fillStyle = '#E5483B'; c.fill();
    }
  }
  function at(x, y, s, flip, fn) { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); fn(); c.restore(); }
  function shadow(x, y, r) { c.beginPath(); c.ellipse(x, y, r, r * 0.22, 0, 0, 7); c.fillStyle = 'rgba(20,30,60,.2)'; c.fill(); }

  function frame(now) {
    requestAnimationFrame(frame); if (st.hide || document.hidden || now - last < 30) return;
    var dt = Math.min(0.06, (now - last) / 1000); last = now;
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
    W = r.width; H = r.height; if (!W || !H) return; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var k = SKY[st.bg], t = (now - T0) / 1000, g = c.createLinearGradient(0, 0, 0, H), gy = H * 0.84, s = H / 185, i;
    g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = k[3]; c.beginPath(); c.moveTo(0, H);
    if (st.bg === 3) for (i = 0; i <= 8; i++) c.lineTo(W * i / 8, H * (i % 2 ? 0.28 : 0.62)); else for (i = 0; i <= 40; i++) c.lineTo(W * i / 40, H * (0.56 - 0.1 * Math.sin(i / 5) - 0.05 * Math.sin(i / 2.3)));
    c.lineTo(W, H); c.fill();
    if (st.bg < 2) for (i = 0; i < 6; i++) { var tx = W * (0.05 + i * 0.18), ty = H * 0.74; c.fillStyle = '#3F8F63'; [0, 1, 2].forEach(function (q) { c.beginPath(); c.moveTo(tx, ty - 74 + q * 17); c.lineTo(tx - 15 - q * 6, ty - 40 + q * 17); c.lineTo(tx + 15 + q * 6, ty - 40 + q * 17); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx, ty - 75); c.lineTo(tx - 8, ty - 57); c.lineTo(tx + 8, ty - 57); c.fill(); }
    c.fillStyle = k[2]; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.74); c.quadraticCurveTo(W / 2, H * 0.66, W, H * 0.74); c.lineTo(W, H); c.fill();
    if (st.bg !== 3) { c.fillStyle = 'rgba(255,255,255,.9)'; snow.forEach(function (p) { p[1] += p[3] * dt * 3; if (p[1] > 1) p[1] = 0; c.beginPath(); c.arc((p[0] + Math.sin(t + p[2] * 9) * 0.01) * W, p[1] * H, p[2], 0, 7); c.fill(); }); }
    // ゆうしゃ と なかま
    var h = st.hero; h.x += (0 - h.x) * Math.min(1, dt * 7); if (h.pose && now > h.until) h.pose = 0;
    var hx = W * (st.foe ? 0.27 : 0.42) + h.x * W * 0.3, bob = Math.sin(t * 3) * 2;
    st.pets.forEach(function (p, i) { var px = hx - (70 + i * 62) * s, ps = p === 'dragon' ? 0.45 : 0.6; shadow(px, gy, 26 * s * ps * 1.5); at(px, gy - 26 * s * ps * 1.5 + Math.abs(Math.sin(t * 4 + i)) * -6, s * ps, false, function () { D[p](c, Math.floor(t * 2 + i) % 2); }); });
    shadow(hx, gy, 30 * s); at(hx, gy - 46 * s + bob, s, false, function () { hero(h.pose, h.eq); });
    // まもの
    var f = st.foe;
    if (f) {
      f.show += ((f.hp > 0 || f.friend ? 1 : 0) - f.show) * Math.min(1, dt * (f.hp > 0 ? 6 : 3)); f.shake = Math.max(0, f.shake - dt * 3);
      var fs = s * f.size, fx0 = W * 0.72 + Math.sin(now / 18) * f.shake * 14, foot = f.kind === 'slime' ? 24 : 50;
      c.globalAlpha = Math.max(0, Math.min(1, f.show)); shadow(fx0, gy, 36 * fs); at(fx0, gy - foot * fs + Math.sin(t * 2.4) * 3, fs, true, function () { D[f.kind](c, Math.floor(t * 1.6) % 2); }); c.globalAlpha = 1;
      if (f.hp > 0) { var bw = Math.min(240, W * 0.26), bx = W * 0.72 - bw / 2; c.fillStyle = '#13203F'; c.fillRect(bx - 4, 10, bw + 8, 40); c.fillStyle = '#fff'; c.font = 'bold 15px "Hiragino Maru Gothic ProN",sans-serif'; c.textAlign = 'center'; c.fillText(f.name, W * 0.72, 27); for (i = 0; i < f.max; i++) { c.fillStyle = i < f.hp ? '#5BD07A' : '#46527A'; c.fillRect(bx + i * bw / f.max + 2, 34, bw / f.max - 4, 10); } }
    }
    for (i = fx.length - 1; i >= 0; i--) { var p = fx[i]; p.t += dt; if (p.t > p.d) { fx.splice(i, 1); continue; } var u = p.t / p.d; c.globalAlpha = 1 - u; if (p.txt) { c.fillStyle = '#fff'; c.strokeStyle = '#13203F'; c.lineWidth = 6; c.font = 'bold ' + 34 * Math.max(0.7, s / 1.6) + 'px "Hiragino Maru Gothic ProN",sans-serif'; c.textAlign = 'center'; c.strokeText(p.txt, p.x * W, p.y * H - u * 40); c.fillText(p.txt, p.x * W, p.y * H - u * 40); } else star(c, p.x * W + p.vx * p.t, p.y * H + p.vy * p.t + 260 * p.t * p.t, p.r, p.col); c.globalAlpha = 1; }
  }
  function burst(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 7, v = 60 + Math.random() * 190; fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 5 + Math.random() * 9, t: 0, d: 0.7 + Math.random() * 0.5, col: ['#FFE27A', '#FF8A3D', '#fff', '#7FD4F5'][i % 4] }); } }
  window.Stage = {
    st: st,
    bg: function (n) { st.bg = n; }, off: function (b) { st.hide = b; if (b) fx.length = 0; cv.classList.toggle('off', b); },
    foe: function (f) { st.foe = f ? { kind: f.kind, name: f.name, hp: f.hp, max: f.hp, size: f.size || 1, show: 0, shake: 0, friend: f.friend } : null; },
    attack: function () { st.hero.x = 1; st.hero.pose = 1; st.hero.until = performance.now() + 450; if (st.foe) { st.foe.hp--; st.foe.shake = 1; } burst(0.72, 0.55, 12); fx.push({ x: 0.72, y: 0.45, txt: st.foe && st.foe.hp <= 0 ? 'かいしんの いちげき！' : 'ヒット！', t: 0, d: 0.9 }); },
    cheer: function () { st.hero.pose = 1; st.hero.until = performance.now() + 700; burst(0.42, 0.4, 26); }
  };
  frame(performance.now() + 100); last = 0;
})();
