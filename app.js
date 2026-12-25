/* ふゆの だいぼうけん（すすみかた・画面）。きろくは この端末の中だけ */
(function () {
  'use strict';
  var VER = '0.1', KEY = 'fuyu_bouken_v1', M = window.Mondai, app = document.getElementById('app'), $ = function (q) { return app.querySelector(q); };
  var S = { coin: 0, day: {}, miss: {}, kmiss: {}, own: {}, eq: {}, open: 1, snd: true };
  try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) for (var k in o) S[k] = o[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dd(n) { return S.day[n] || (S.day[n] = { step: 0, sec: 0 }); }
  function isOpen(n) { return n === 1 || S.open >= n || (dd(n - 1).done && dd(n - 1).done < today()); }

  /* ---------- おと ---------- */
  var ac = null;
  function tone(f, t, d, type, v) { if (!S.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); var o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v || 0.16, s); g.gain.exponentialRampToValueAtTime(0.001, s + d); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d); } catch (e) {} }
  window.Oto = {
    pon: function (i) { tone(440 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i % 11] / 12), 0, 0.25); },
    hit: function () { tone(190, 0, 0.12, 'square', 0.1); tone(700, 0.05, 0.15); tone(1050, 0.13, 0.2); },
    oshii: function () { tone(330, 0, 0.18, 'sine', 0.12); tone(294, 0.14, 0.25, 'sine', 0.12); },
    win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, i * 0.13, 0.3); }); }
  };

  /* ---------- 共通 ---------- */
  var DAYS = {
    1: { name: 'ゆきの そうげん', ic: '🌲', foes: [['slime', 'ゆきスライム', 3, 1.3], ['obake', 'こごえおばけ', 3, 1.1], ['slime', 'おおスライム', 4, 1.9]], intro: 'ゆきの そうげんに、ひかる とびらが あらわれた。\nまものを たおして、1つめの「ひかりの かぎ」を 見つけよう！' },
    2: { name: 'こおりの どうくつ', ic: '🧊', foes: [['obake', 'こおりおばけ', 3, 1.2], ['mahou', 'ふぶきの まほうつかい', 3, 1.1], ['golem', 'こおりゴーレム', 4, 1.3]], intro: 'かぎが ひかって、どうくつの 入口を てらしている。\n2つめの かぎは この おくだ！' },
    3: { name: 'ドラゴンの 山', ic: '🌋', foes: [['golem', 'いわゴーレム', 3, 1.2], ['mahou', 'ほのおの まほうつかい', 3, 1.1], ['dragon', 'やまの ドラゴン', 4, 1.35]], intro: 'さいごの かぎは、ドラゴンが まもっているらしい。\nここまで きた きみなら だいじょうぶ！' }
  };
  var FRIEND = 'ドラゴンは さみしくて、かぎを かくしていたみたい。\n「いっしょに あそんで くれる？」 ちびドラゴンが なかまに なった！';
  var timer = 0, cur = 0, alive = 0;   // alive：画面が かわったら 前の つづきを とめる
  function run(n) { cur = n; timer = Date.now(); }
  function pause() { if (cur) clock(cur); timer = 0; cur = 0; }
  function clock(n) { if (timer) { dd(n).sec += Math.min(1200, Math.round((Date.now() - timer) / 1000)); timer = Date.now(); save(); } }
  function head(t) { document.getElementById('ttl').textContent = t; coin(0); }
  function coin(n) { var e = document.getElementById('coin'); if (n) { S.coin += n; save(); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } e.textContent = '🪙 ' + S.coin; }
  function later(fn, ms) { var a = alive; setTimeout(function () { if (a === alive) fn(); }, ms); }
  function show(html) { alive++; app.innerHTML = html; }
  function pets() { Stage.st.pets = S.eq.pet ? [S.eq.pet] : []; Stage.st.hero.eq = S.eq; }
  function talk(msg, btn, fn) { show('<div class="msg">' + msg + '</div><div class="row"><button class="big">' + btn + '</button></div>'); $('.big').onclick = function () { Oto.pon(4); fn(); }; }

  /* ---------- ちず ---------- */
  function home() {
    pause(); Stage.off(false); Stage.bg(0); Stage.foe(null); pets(); head('ふゆの だいぼうけん');
    var now = 0, h = '', n, keys = 0;
    for (n = 1; n <= 3; n++) { var d = dd(n), op = isOpen(n); if (d.done) keys++; else if (op && !now) now = n;
      h += '<button class="day ' + (d.done ? 'done' : op ? (now === n ? 'now' : '') : 'lock') + '" data-n="' + n + '"><span>' + n + '日目</span><i>' + (d.done ? '🗝️' : op ? DAYS[n].ic : '🔒') + '</i><b>' + DAYS[n].name + '</b><span>' + (d.done ? 'クリア！' : op ? (d.step ? 'つづきから（' + d.step + '／3）' : 'ぼうけんに 出る') : '') + '</span></button>'; }
    var msg = now ? (dd(now).step ? 'おかえり！ つづきから はじめよう。' : now + '日目の ぼうけんに 出かけよう！') : keys === 3 ? 'ひかりの かぎが 3つ そろった！ きみは ほんものの ゆうしゃだ！' : 'きょうの ぼうけんは おしまい。よく がんばったね！\nつぎの ばしょは、あした ひらくよ。';
    show('<div class="msg">' + msg + '</div><div class="days">' + h + '</div><div class="row"><button class="big sub" id="shop">🎒 おみせ・そうび</button></div><div class="foot"><button id="oya">おうちの人へ</button>　書き順データ：KanjiVG（CC BY-SA 3.0）　ver ' + VER + '</div>');
    app.querySelectorAll('.day').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n; if (!isOpen(n)) { $('.msg').textContent = dd(n - 1).done ? 'ここは あした ひらくよ。おたのしみに！' : 'まえの ばしょを クリアすると、つぎの日に ひらくよ。'; return Oto.oshii(); } if (dd(n).done) { $('.msg').textContent = DAYS[n].name + 'の かぎは もう 手に入れたよ！'; return; } Oto.pon(4); start(n); }; });
    $('#shop').onclick = shop; $('#oya').onclick = oya;
  }
  function start(n) { head(n + '日目 ' + DAYS[n].name); Stage.off(false); Stage.bg(n); pets(); run(n); var s = dd(n).step; if (s === 0) talk(DAYS[n].intro, 'すすむ！', function () { battle(n); }); else if (s === 1) kanjiIntro(n); else if (s === 2) doorIntro(n); else clear(n); }
  function stepDone(n, s) { dd(n).step = s; clock(n); save(); }

  /* ---------- ① 九九バトル ---------- */
  function battle(n) {
    var qs = M.kukuSet(n, S.miss), foes = DAYS[n].foes.slice(), left = 0, name = '', back = [], total = 0;
    function nextFoe() {
      if (!foes.length) { if (back.length) { foes.push(['slime', 'おさらいスライム', back.length, 1.1]); qs = back; back = []; back.off = true; } else return end(); }
      var f = foes.shift(); left = f[2]; name = f[1]; Stage.foe({ kind: f[0], name: f[1], hp: f[2], size: f[3] });
      talk(name === 'おさらいスライム' ? 'さっきの もんだいが、おさらいスライムに なって あらわれた！\nもう 1回 ちょうせんだ！' : name + 'が あらわれた！\nこたえを えらんで こうげきだ！', 'たたかう！', ask);
    }
    function ask() {
      var q = qs.shift(), miss = 0, lock = false;
      show('<div class="msg"><div class="q">' + q.a + ' × ' + q.b + ' ＝ ？<small>' + q.yomi + '</small></div><div class="h"></div></div><div class="cs">' + q.choices.map(function (v) { return '<button data-v="' + v + '">' + v + '</button>'; }).join('') + '</div>');
      app.querySelectorAll('.cs button').forEach(function (b) { b.onclick = function () {
        if (lock || b.classList.contains('ng')) return;
        if (+b.dataset.v !== q.ans) { miss++; b.classList.add('ng'); Oto.oshii(); $('.h').textContent = 'おしい！ ' + (miss === 1 ? q.hint1 : q.hint2); return; }
        lock = true; b.classList.add('ok'); Oto.hit(); Stage.attack(); coin(3); total++; left--;
        $('.q').innerHTML = q.a + ' × ' + q.b + ' ＝ ' + q.ans; $('.h').textContent = q.yomiAll + '！';
        if (miss) { S.miss[q.key] = (S.miss[q.key] || 0) + 1; if (!back.off && back.length < 3) back.push(q); } else if (S.miss[q.key] > 0 && !back.off) S.miss[q.key]--;
        save(); later(function () { if (left > 0) ask(); else { Oto.win(); talk(name + 'を たおした！', 'つぎへ', nextFoe); } }, 1300);
      }; });
    }
    function end() { stepDone(n, 1); Stage.foe(null); Stage.cheer(); Oto.win(); talk('九九バトル クリア！ コインを ' + total * 3 + 'まい 手に入れた。\nおや？ とびらに「かん字の ふういん」が かかっている。', 'ふういんを とく', function () { kanjiIntro(n); }); }
    nextFoe();
  }

  /* ---------- ② かん字の ふういん ---------- */
  function kanjiIntro(n) { Stage.off(false); Stage.foe(null); talk('かん字を 書き順どおりに なぞると、ふういんが とけるよ。\nきょうは 3字。ゆっくりで だいじょうぶ！', 'はじめる', function () { kanji(n, 0, 1, 0); }); }
  function kanji(n, i, pass, before) {
    var ks = M.KANJI_DAY[n], k = ks[i], f = KANJI[k]; Stage.off(true); run2();
    function run2() { if (!timer) run(n); }
    show('<div class="kj"><svg class="pad"></svg><div class="side"><div class="word">' + f.a + '<u>' + f.y + '</u>' + f.b + '</div><div class="msg">' + (pass === 1 ? '赤い ● から なぞろう。\n' + f.tip : 'こんどは じぶんの 力で！\n書き順を おもいだして') + '</div><div class="pips">' + f.d.map(function () { return '<i></i>'; }).join('') + '</div><div class="row"><span>ふういん ' + (i + 1) + '／3　' + (pass === 1 ? '①なぞる' : '②じぶんで') + '</span></div></div></div>');
    var base = $('.msg').textContent;
    window.__pad = KanjiPad($('.pad'), {
      k: k, info: f, pass: pass, say: function (m) { $('.msg').textContent = m || base; }, pip: function (j) { app.querySelectorAll('.pips i').forEach(function (e, x) { e.classList.toggle('on', x < j); }); },
      done: function (ms) {
        if (!$('.pad') || !$('.pips')) return;
        if (pass === 1) { Oto.pon(7); return kanji(n, i, 2, ms); }
        if (ms) S.kmiss[k] = (S.kmiss[k] || 0) + ms; coin(10); Oto.win(); clock(n);
        $('.word').innerHTML = f.a + '<u>' + k + '</u>' + f.b; $('.msg').textContent = 'ふういんが とけた！ コイン 10まい！'; 
        $('.side .row').innerHTML = '<button class="big">' + (i < 2 ? 'つぎの 字へ' : 'とびらへ') + '</button>';
        $('.big').onclick = function () { if (i < 2) kanji(n, i + 1, 1, 0); else { stepDone(n, 2); doorIntro(n); } };
      }
    });
  }

  /* ---------- ③ ひらめきの とびら ---------- */
  function fig(z) {
    var h = '', n = z.n, w = n > 1 ? 34 : 70, i;
    for (i = 0; i < n; i++) { var x = n === 1 ? 50 : 50 + (i - (n - 1) / 2) * 31, r = n > 1 ? 14 : 34, p = '';
      if (z.s === 'maru') h += '<circle cx="' + x + '" cy="50" r="' + r + '" fill="' + z.c + '"/>';
      else if (z.s === 'shikaku') h += '<rect x="' + (x - r * 0.9) + '" y="' + (50 - r * 0.9) + '" width="' + r * 1.8 + '" height="' + r * 1.8 + '" rx="4" fill="' + z.c + '"/>';
      else if (z.s === 'sankaku') h += '<path d="M' + x + ' ' + (50 - r) + 'L' + (x + r) + ' ' + (50 + r * 0.8) + 'H' + (x - r) + 'Z" fill="' + z.c + '"/>';
      else if (z.s === 'ya') h += '<path transform="rotate(' + z.r + ' 50 50)" d="M50 12L82 48H62V88H38V48H18Z" fill="' + z.c + '"/>';
      else { for (var a = 0; a < 10; a++) { var q = a % 2 ? r * 0.45 : r, t = -Math.PI / 2 + a * Math.PI / 5; p += (a ? 'L' : 'M') + (x + Math.cos(t) * q).toFixed(1) + ' ' + (50 + Math.sin(t) * q).toFixed(1); } h += '<path d="' + p + 'Z" fill="' + z.c + '"/>'; } }
    return '<svg viewBox="0 0 100 100">' + h + '</svg>';
  }
  function board(p) {
    if (p.t === 'narabi') return '<div class="nums">' + p.items.map(function (z) { return z ? '<span>' + fig(z) + '</span>' : '<span class="hole">？</span>'; }).join('<b class="arr">›</b>') + '</div>';
    if (p.t === 'kazu') return '<div class="nums">' + p.items.map(function (v) { return v === null ? '<span class="hole">？</span>' : '<span>' + v + '</span>'; }).join('<b class="arr">›</b>') + '</div>';
    if (p.t === 'hyou') return '<div class="hyou">' + p.items.map(function (z, i) { return i === p.hole ? '<span class="hole">？</span>' : '<span>' + fig(z) + '</span>'; }).join('') + '</div>';
    if (p.t === 'tenbin') return '<div class="ten">' + p.rows.map(function (r) { return '<div><p>' + r[0] + '</p><em>と<br>つりあう</em><p' + (r[1] === '？' ? ' class="hole"' : '') + '>' + r[1] + '</p></div>'; }).join('') + '</div>';
    var n = p.size, u = 60, h = '', x, y; for (x = 0; x < n; x++) for (y = 0; y < n; y++) h += '<rect x="' + (x * u + 3) + '" y="' + ((n - 1 - y) * u + 3) + '" width="' + (u - 6) + '" height="' + (u - 6) + '" rx="8" fill="#EAF2FE"/>';
    function tx(q, s, c) { return '<text x="' + (q[0] * u + u / 2) + '" y="' + ((n - 1 - q[1]) * u + u / 2 + 11) + '" text-anchor="middle" font-size="32" font-weight="bold" fill="' + (c || '#1F3864') + '">' + s + '</text>'; }
    for (var m in p.marks) h += tx(p.marks[m], m); h += tx(p.start, '🤖');
    return '<svg viewBox="0 0 ' + n * u + ' ' + n * u + '">' + h + '</svg><div class="card" style="background:#13203F;color:#fff;font-size:28px;font-weight:bold;text-align:center">めいれい<br>' + p.show + '</div>';
  }
  function doorIntro(n) { Stage.off(false); Stage.foe({ kind: 'takara', name: '', hp: 0, size: 1.3, friend: true }); talk('ひらめきの とびらだ！\nなぞを 4つ とくと、たからばこが ひらくよ。', 'なぞを とく', function () { door(n, 0); }); }
  function door(n, i) {
    var p = M.HIRAMEKI[n][i], a = M.answerOf(p), cs = M.choicesOf(p), miss = 0, lock = false; Stage.off(true); if (!timer) run(n);
    show('<div class="msg" style="min-height:92px"><div>なぞ ' + (i + 1) + '／4　' + p.q + '</div><div class="h" style="text-align:left"></div></div><div class="pz">' + board(p) + '</div><div class="cs" style="flex:none;height:120px"></div>');
    cs.forEach(function (v) { var b = document.createElement('button'); b.innerHTML = typeof v === 'object' ? fig(v) : v; $('.cs').appendChild(b);
      b.onclick = function () { if (lock || b.classList.contains('ng')) return;
        if (!M.same(v, a)) { miss++; b.classList.add('ng'); Oto.oshii(); $('.h').textContent = 'おしい！ ヒント：' + p.hint; return; }
        lock = true; b.classList.add('ok'); Oto.win(); coin(10); app.querySelectorAll('.hole').forEach(function (e) { e.innerHTML = typeof v === 'object' ? fig(v) : v + (p.t === 'tenbin' ? 'こ' : ''); });
        $('.h').textContent = 'ひらめいた！ ' + p.why; $('.cs').innerHTML = '<button class="big" style="grid-column:1/-1">' + (i < 3 ? 'つぎの なぞ' : 'たからばこを あける！') + '</button>'; $('.big').onclick = function () { if (i < 3) door(n, i + 1); else { stepDone(n, 3); clear(n); } }; }; });
  }

  /* ---------- クリア ---------- */
  function clear(n) {
    var d = dd(n); pause(); Stage.off(false); Stage.foe(n === 3 ? { kind: 'dragon', name: '', hp: 0, size: 1, friend: true } : { kind: 'takara', name: '', hp: 0, size: 1.4, friend: true });
    if (!d.done) { d.done = today(); coin(30); if (n === 3) { S.own.dragon = 1; S.eq.pet = 'dragon'; } save(); }
    pets(); if (n === 3) Stage.st.pets = []; Stage.cheer(); Oto.win();
    talk(n + 'つめの「ひかりの かぎ」を 手に入れた！ コイン 30まい！' + (n === 3 ? '\n' + FRIEND : '\nきょうの ぼうけんは ここまで。よく がんばったね！'), 'ちずに もどる', home);
  }

  /* ---------- おみせ ---------- */
  var SHOP = [['boushi', 'santa', '🎅', 'サンタぼうし', 60], ['boushi', 'oukan', '👑', 'おうかん', 150], ['ken', 'honoo', '🔥', 'ほのおの けん', 80], ['ken', 'koori', '❄️', 'こおりの けん', 120], ['pet', 'slime', '🟢', 'なかま スライム', 100], ['pet', 'obake', '👻', 'なかま おばけ', 120], ['pet', 'robo', '🤖', 'なかま ロボ', 160], ['pet', 'dragon', '🐉', 'ちびドラゴン', 0]];
  function shop(m) {
    pause(); Stage.off(false); Stage.foe(null); pets(); head('おみせ・そうび');
    show('<div class="msg" style="min-height:64px">' + (typeof m === 'string' ? m : 'いらっしゃい！ コインで すきな ものを えらんでね。') + '</div><div class="shop">' + SHOP.map(function (s, i) { var own = S.own[s[1]], on = S.eq[s[0]] === s[1], sec = !s[4] && !own; return '<button data-i="' + i + '" class="' + (on ? 'on' : own || S.coin >= s[4] && !sec ? '' : 'no') + '"><i>' + (sec ? '❔' : s[2]) + '</i>' + (sec ? 'ひみつの なかま' : s[3]) + '<br>' + (on ? 'そうび中' : own ? 'もっている' : sec ? '3日目で 会える' : '🪙 ' + s[4]) + '</button>'; }).join('') + '</div>');
    app.querySelectorAll('.shop button').forEach(function (b) { b.onclick = function () { var s = SHOP[+b.dataset.i];
      if (!S.own[s[1]]) { if (!s[4]) return shop('だれに 会えるかは、おたのしみ！'); if (S.coin < s[4]) { Oto.oshii(); return shop('あと ' + (s[4] - S.coin) + 'まいで 買えるよ！'); } S.own[s[1]] = 1; S.eq[s[0]] = s[1]; coin(-s[4]); Oto.win(); shop(s[3] + 'を 手に入れた！'); Stage.cheer(); return; }
      if (S.eq[s[0]] === s[1]) { delete S.eq[s[0]]; m = s[3] + 'を はずしたよ。'; } else { S.eq[s[0]] = s[1]; m = s[3] + 'を そうびした！'; } save(); Oto.pon(4); shop(m); }; });
  }

  /* ---------- おうちの人へ ---------- */
  function oya() {
    pause(); Stage.off(true); head('おうちの人へ');
    var ms = Object.keys(S.miss).filter(function (k) { return S.miss[k] > 0; }).map(function (k) { return k.replace('x', '×'); }), km = Object.keys(S.kmiss).filter(function (k) { return S.kmiss[k] > 0; });
    show('<div class="card oya"><h2>きろく（この端末の中だけに残ります）</h2><table><tr><th>日</th><th>進み</th><th>使った時間</th></tr>' + [1, 2, 3].map(function (n) { var d = dd(n); return '<tr><td>' + n + '日目</td><td>' + (d.done ? 'クリア（' + d.done + '）' : d.step + '／3') + '</td><td>' + (d.sec ? '約' + Math.max(1, Math.round(d.sec / 60)) + '分' : '−') + '</td></tr>'; }).join('') + '</table><p>つまずいた九九：' + (ms.join('、') || 'なし') + '（次の日に自動でもう一度出ます）<br>書き順で迷った漢字：' + (km.join('、') || 'なし') + '</p><h2>見守りのポイント</h2><p>・時間制限はなく、間違えても何も減りません。<br>・九九・漢字・なぞの区切りごとに保存されるので、途中でやめても大丈夫です。<br>・漢字は書き順だけを見ています。字の形は、その日の3字を紙に1回書いて見てあげてください。</p><h2>設定</h2><button id="op">つぎの日を 今すぐ開く</button><button id="rs">きろくを 全部消す</button><p id="note"></p><p style="font-size:14px">書き順データ：KanjiVG（© Ulrich Apel）を加工して使用。ライセンス CC BY-SA 3.0<br>https://kanjivg.tagaini.net　https://creativecommons.org/licenses/by-sa/3.0/</p></div>');
    $('#op').onclick = function () { var n = dd(1).done ? dd(2).done ? 0 : 2 : 0; if (n === 2 || dd(2).done) { S.open = dd(2).done ? 3 : 2; save(); $('#note').textContent = S.open + '日目を開きました。'; } else $('#note').textContent = '先に1日目をクリアしてください。'; };
    var arm = false; $('#rs').onclick = function () { if (!arm) { arm = true; this.textContent = '本当に消す（元に戻せません）'; return; } localStorage.removeItem(KEY); location.reload(); };
  }

  document.getElementById('bHome').onclick = home;
  var bs = document.getElementById('bSnd'); function sn() { bs.textContent = S.snd ? '🔊' : '🔇'; } bs.onclick = function () { S.snd = !S.snd; save(); sn(); }; sn();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (timer) clock(cur); timer = 0; } else if (cur) timer = Date.now(); });
  home();
})();
