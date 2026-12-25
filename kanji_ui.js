/* かん字の ふういん：書き順どおりに なぞる。1回目＝おてほんつき、2回目＝うすい字だけ */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function pts(d, n) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); var L = p.getTotalLength(), o = []; for (var i = 0; i < n; i++) { var q = p.getPointAtLength(L * i / (n - 1)); o.push([q.x, q.y]); } return o; }
  // o = {k, info, pass, say(msg), pip(i), done(misses)}
  window.KanjiPad = function (svg, o) {
    var T = o.info.d.map(function (d) { return pts(d, 24); }), i = 0, miss = 0, total = 0, cur = null, dead = false, demo = 0;
    svg.setAttribute('viewBox', '0 0 109 109');
    function draw() {
      var guide = o.pass === 1 || miss >= 2, h = '<path d="M54.5 4V105M4 54.5H105" stroke="#D8E2F2" stroke-width=".7" stroke-dasharray="3 3"/>';
      h += '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="6">';
      o.info.d.forEach(function (d, j) { h += '<path d="' + d + '" stroke="' + (j < i ? '#1F2A44' : j === i && guide ? '#FFB3A8' : '#E4E9F1') + '"/>'; });
      h += '</g>';
      if (guide && i < T.length) { var s = T[i][0]; h += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="4.4" fill="#D93025"/><circle id="dm" r="3" fill="#FF8A3D"/>'; }
      svg.innerHTML = h + '<polyline id="ink" fill="none" stroke="#2F7BE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    function tick() { if (dead || !svg.isConnected) return; var m = svg.querySelector('#dm'); if (m && T[i]) { demo = (demo + 0.45) % 32; var q = T[i][Math.min(23, Math.floor(demo))]; m.setAttribute('cx', q[0]); m.setAttribute('cy', q[1]); m.setAttribute('opacity', cur ? 0 : 1); } requestAnimationFrame(tick); }
    function pos(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 109 / r.width, (e.clientY - r.top) * 109 / r.height]; }
    function next(auto) {
      if (auto) o.say('いっしょに 書いたよ。つぎの 線へ いこう');
      i++; miss = 0; demo = 0; o.pip(i); draw();
      if (i >= T.length) { dead = true; setTimeout(function () { o.done(total); }, 550); }
    }
    svg.onpointerdown = function (e) { if (dead || cur || !e.isPrimary) return; e.preventDefault(); cur = [pos(e)]; try { svg.setPointerCapture(e.pointerId); } catch (x) {} };
    svg.onpointermove = function (e) { if (!cur || !e.isPrimary) return; cur.push(pos(e)); svg.querySelector('#ink').setAttribute('points', cur.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ')); };
    svg.onpointerup = function (e) {
      if (!cur || !e.isPrimary) return; var u = cur; cur = null;
      var r = Mondai.judge(u, T.slice(i), miss >= 2 ? 1.6 : 1);
      if (r === 'ok') { window.Oto.pon(i); o.say(''); return next(); }
      miss++; total++; draw(); window.Oto.oshii();
      if (miss >= 4) return next(true);
      o.say(r === 'gyaku' ? 'おしい！ むきが はんたいだよ。赤い ● から 書こう' : r === 'jun' ? 'おしい！ その線は まだ あと。いまは こっちだよ' : 'おしい！ 線の 上を ゆっくり なぞってみよう');
      if (miss === 1) { miss = 1; var g = o.pass; o.pass = 1; draw(); o.pass = g; }
    };
    svg.onpointercancel = function () { cur = null; draw(); };
    draw(); tick();
    return { targets: T, stop: function () { dead = true; } };
  };
})();
