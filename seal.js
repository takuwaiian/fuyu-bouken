/* がんばりシール。もらえる シールは「やったこと」の きろく（gan.days）から きまる。
   おなじことを 3回で キラキラ、7回で にじ色に そだつ。ついた ○ 1つに 1まい はれる。絵は すべて chara.js の 自作 */
(function (g) {
  'use strict';
  // [id, 名まえ, しゅるい(u うんどう/b べんきょう/m メダル/s さいしょから), 絵]
  var ALL = [
    ['slime', 'おおスライム', 's', 'slime'], ['obake', 'こごえおばけ', 's', 'obake'], ['penguin', 'ペンギン', 's', 'penguin'],
    ['kaeru', 'カエルジャンプ', 'u'], ['kaidan', '階だん', 'u'], ['sakadachi', 'さか立ち', 'u'], ['board', 'バランスボード', 'u'], ['youtube', 'YouTubeの うんどう', 'u'], ['kouen', '公園', 'u'], ['jitensha', '自てん車', 'u'], ['nawa', 'なわとび', 'u'], ['ball', 'ボールなげ', 'u'], ['nobi', 'ストレッチ', 'u'],
    ['kuku', '九九バトル', 'b', 'yukislime'], ['kanji', 'かん字の ふういん', 'b', 'fukurou'], ['nazo', 'ひらめきの とびら', 'b', 'golem'], ['eigo', 'えいごバトル', 'b', 'kitsune'],
    ['dokusho', '読書', 'b', 'koobake'], ['drill', 'ドリル', 'b', 'robo'], ['ondoku', '音読', 'b', 'yukidaruma'], ['kukukami', '九九を 言う', 'b', 'kinslime'], ['kaki', 'かん字を 書く', 'b', 'iwagolem']
  ];
  g.Gan.ST.forEach(function (s, i) { ALL.push(['st' + i, s[0] + 'の メダル', 'm', i]); });
  var BY = {}; ALL.forEach(function (a) { BY[a[0]] = a; });
  function base(id) { return id.replace(/\d+$/, ''); }
  function counts(days) { var n = {}; Object.keys(days).forEach(function (d) { ['b', 'u'].forEach(function (k) { (days[d][k] || []).forEach(function (id) { id = base(id); n[id] = (n[id] || 0) + 1; }); }); }); return n; }
  function has(id, n, got) { var a = BY[id]; return !!a && (a[2] === 's' || (a[2] === 'm' ? got.indexOf(a[3]) >= 0 : n[id] > 0)); }
  function level(id, n) { var v = n[id] || 0; return v >= 7 ? 2 : v >= 3 ? 1 : 0; }
  function key(c, i) { return c.kami ? 'p' + i : c.d; }
  // i日目の わく：[{k:きろくの名まえ, t:'b'|'u'|'x', on:○が ついているか}]
  function slots(c, i) { var o = []; ['b', 'u', 'x'].forEach(function (t) { if (t === 'x' && !g.Gan.boss(i)) return; o.push({ t: t, on: !!(c && c[t]), k: c ? key(c, i) + t : '' }); }); return o; }
  function left(cs, seal) { var n = 0; cs.forEach(function (c, i) { slots(c, i).forEach(function (s) { if (s.on && !seal[s.k]) n++; }); }); return n; }
  function full(c, i, seal) { return !!(c && c.ok) && slots(c, i).every(function (s) { return seal[s.k]; }); }

  /* ---------- 絵 ---------- */
  var Q = 176, memo = {};
  function cvs(w, h) { var e = document.createElement('canvas'); e.width = w; e.height = h || w; return e; }
  function medal(x, i) { var s = g.Gan.ST[i], r = x.createRadialGradient(130, 120, 10, 150, 150, 110); r.addColorStop(0, '#FFF8D0'); r.addColorStop(1, '#E0A01B');
    x.fillStyle = s[2]; [[-1, 100], [1, 200]].forEach(function (q) { x.beginPath(); x.moveTo(q[1] - 28, 190); x.lineTo(q[1] + 28, 190); x.lineTo(q[1] + 28 + q[0] * 14, 290); x.lineTo(q[1] + q[0] * 14, 268); x.lineTo(q[1] - 28 + q[0] * 14, 290); x.closePath(); x.fill(); });
    x.fillStyle = r; x.beginPath(); for (var a = 0; a < 40; a++) { var z = a * Math.PI / 20, q = a % 2 ? 100 : 110; x.lineTo(150 + Math.cos(z) * q, 125 + Math.sin(z) * q); } x.closePath(); x.fill(); x.lineWidth = 5; x.strokeStyle = '#2A2340'; x.stroke();
    x.beginPath(); x.arc(150, 125, 78, 0, 7); x.fillStyle = s[3]; x.fill(); x.strokeStyle = s[2]; x.lineWidth = 7; x.stroke(); x.font = '92px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(s[1], 150, 131); }
  function rawPic(id) {   // 絵だけ（まわりの すきまを きりとって まん中へ）
    var a = BY[id], w = cvs(320), x = w.getContext('2d'); if (a[2] === 'm') medal(x, a[3]); else { x.translate(160, 275); x.scale(1.6, 1.6); if (a[2] === 'u') g.Chara.hero(x, { nawa: 1.0, kaeru: 0.75, kaidan: 1.1, ball: 0.3, youtube: 0.5, nobi: 0.7, sakadachi: 0 }[id] || 0.4, { sport: id, eq: {} }); else g.Chara.draw(x, a[3], 0.5, {}); }
    var d = x.getImageData(0, 0, 320, 320).data, x0 = 320, y0 = 320, x1 = 0, y1 = 0; for (var y = 0; y < 320; y += 2) for (var i = 0; i < 320; i += 2) if (d[(y * 320 + i) * 4 + 3] > 20) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    var pw = x1 - x0 + 4, ph = y1 - y0 + 4, k = 138 / Math.max(pw, ph), o = cvs(Q); o.getContext('2d').drawImage(w, x0 - 2, y0 - 2, pw, ph, (Q - pw * k) / 2, (Q - ph * k) / 2, pw * k, ph * k); return o;
  }
  function tint(src, fill) { var o = cvs(Q), x = o.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = fill; x.fillRect(0, 0, Q, Q); return o; }
  function fat(x, src, r) { for (var a = 0; a < 24; a++) x.drawImage(src, Math.cos(a * Math.PI / 12) * r, Math.sin(a * Math.PI / 12) * r); x.drawImage(src, 0, 0); }
  function img(id, lv) {   // lv：0 ふつう／1 キラキラ／2 にじ色／-1 かげ
    var m = id + lv; if (memo[m]) return memo[m]; var p = rawPic(id), o = cvs(Q), x = o.getContext('2d'), i;
    if (lv < 0) { x.drawImage(tint(p, '#B9C6DC'), 0, 0); return memo[m] = o.toDataURL(); }
    var rim = cvs(Q), rx = rim.getContext('2d'); fat(rx, p, lv ? 15 : 11); var fill = '#fff';
    if (lv === 1) { fill = x.createLinearGradient(0, 0, Q, Q); ['#FFF6B8', '#F2B21B', '#FFFDEB', '#F2B21B', '#FFF0A0'].forEach(function (c, i) { fill.addColorStop(i / 4, c); }); }
    if (lv === 2) { fill = x.createLinearGradient(0, 0, Q, Q); ['#FF8AA8', '#FFC46A', '#FFF27A', '#7AE09A', '#6AC4FF', '#B98AFF'].forEach(function (c, i) { fill.addColorStop(i / 5, c); }); }
    x.shadowColor = 'rgba(31,42,68,.45)'; x.shadowBlur = 5; x.shadowOffsetY = 3; x.drawImage(tint(rim, fill), 0, 0); x.shadowColor = 'transparent';
    if (lv) { var w = cvs(Q); fat(w.getContext('2d'), p, 7); x.drawImage(tint(w, '#fff'), 0, 0); }
    x.drawImage(p, 0, 0);
    if (lv) [[24, 30, 13], [152, 42, 10], [146, 146, 14], [30, 138, 9]].slice(0, lv * 2 + 1).forEach(function (q, i) { g.Chara.fx(x, 'hoshi', q[0], q[1], q[2], lv === 2 ? [0, 3, 2, 1][i] : 0, 0.2); });
    return memo[m] = o.toDataURL();
  }

  /* ---------- かくれた え（ステージごと。1日ぶん はりおわると 1まい めくれる） ---------- */
  var SC = [
    { sky: ['#BDE8FF', '#F2FBE4'], hill: ['#8FCB7A', '#5FA355'], deco: '🌲🌳🌲🌳', w: [['slime', 90, 1], ['kitsune', 235, 1], ['H', 370, 1.05], ['fukurou', 500, .9], ['yukidaruma', 620, .95]] },
    { sky: ['#FFE0B8', '#FFF6E0'], hill: ['#C9B79A', '#8F7E66'], deco: '⛰️🪨⛰️🪨', w: [['iwagolem', 110, 1], ['penguin', 250, .95], ['H', 380, 1.05], ['takara', 505, .9], ['golem', 620, .95]] },
    { sky: ['#3A4A80', '#C98AB0'], hill: ['#7A88A8', '#46526E'], deco: '🏭⚙️🏭⚙️', w: [['robo', 100, 1.05], ['koobake', 235, .9], ['H', 365, 1.05], ['robo', 495, .8], ['iwagolem', 615, .95]] },
    { sky: ['#1E5A8A', '#BFF3F7'], hill: ['#A8ECF2', '#4FB6C8'], deco: '💎🧊💎🧊', w: [['golem', 100, .95], ['kinslime', 240, 1], ['H', 370, 1.05], ['penguin', 495, .95], ['obake', 615, 1]] },
    { sky: ['#5A1E4A', '#FF9A4A'], hill: ['#B0503A', '#6A2A33'], deco: '🌋🔥🌋🔥', w: [['fukurou2', 100, 1], ['slime', 235, .9], ['H', 370, 1.05], ['iwagolem', 500, 1], ['kitsune', 620, .95]] },
    { sky: ['#2A2F6A', '#FFC98A'], hill: ['#7FBF8A', '#3F7F5A'], deco: '🏰✨🎆✨', w: [['H', 110, 1.05], ['dragon', 270, 1], ['kinslime', 420, .8], ['takara', 540, .95], ['obake', 645, .85]] }
  ];
  function scene(cv, s, open) {   // open[i]＝i日目が めくれたか
    var n = g.Gan.size(s), W = 700, H = 150, x, z = SC[s], i; cv.width = W; cv.height = H; x = cv.getContext('2d');
    var a = x.createLinearGradient(0, 0, 0, H); a.addColorStop(0, z.sky[0]); a.addColorStop(1, z.sky[1]); x.fillStyle = a; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; Array.from(z.deco).filter(function (c) { return c !== '\uFE0F'; }).forEach(function (c, i) { x.font = '58px sans-serif'; x.globalAlpha = .8; x.fillText(c, 165 + i * 132, 84); }); x.globalAlpha = 1;
    a = x.createLinearGradient(0, 80, 0, H); a.addColorStop(0, z.hill[0]); a.addColorStop(1, z.hill[1]); x.fillStyle = a; x.beginPath(); x.moveTo(0, 96); for (i = 0; i <= 14; i++) x.lineTo(i * 50, 100 + Math.sin(i * 1.1) * 9); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    z.w.forEach(function (q, i) { x.save(); x.translate(q[1], 140); x.scale(q[2], q[2]); if (q[0] === 'H') g.Chara.hero(x, 1 + i, { eq: {}, mode: 'x', noBob: true, happy: true, armL: 2.4, armR: -2.4 }); else g.Chara.draw(x, q[0], 1 + i, {}); x.restore(); });
    for (i = 0; i < n; i++) { if (open[i]) continue; var w = W / n, X = i * w; a = x.createLinearGradient(X, 0, X + w, H); a.addColorStop(0, '#F4F9FF'); a.addColorStop(1, '#BCD2EE'); x.fillStyle = a; x.fillRect(X, 0, w, H); x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(X + 2, 2, w - 4, H - 4); x.fillStyle = '#7F9BC4'; x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText('？', X + w / 2, 96); }
  }
  g.Seal = { ALL: ALL, BY: BY, base: base, counts: counts, has: has, level: level, slots: slots, left: left, full: full, img: img, scene: scene };
})(typeof window !== 'undefined' ? window : globalThis);
