/* ふゆの だいぼうけん（すすみかた・画面）。きろくは この端末の中だけ */
(function () {
  'use strict';
  var VER = '0.2', KEY = 'fuyu_bouken_v1', M = window.Mondai, app = document.getElementById('app'), $ = function (q) { return app.querySelector(q); };
  var S = { coin: 0, day: {}, miss: {}, kmiss: {}, emiss: {}, own: {}, eq: {}, log: {}, tk: 0, open: 1, snd: true, bgm: true };
  try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) for (var k in o) S[k] = o[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return ymd(new Date()); }
  // day[1〜3]＝あさ、day['y1'〜'y3']＝ゆうがた
  function dd(n) { return S.day[n] || (S.day[n] = { step: 0, sec: 0 }); }
  function isOpen(n) { return n === 1 || S.open >= n || !!(dd(n - 1).done && dd(n - 1).done < today()); }
  function lg(d) { d = d || today(); return S.log[d] || (S.log[d] = {}); }
  (function () { var x = new Date(); x.setDate(x.getDate() - 14); x = ymd(x); Object.keys(S.log).forEach(function (d) { if (d < x) delete S.log[d]; }); })();

  if (!S.gan) { S.gan = { base: 9, days: {}, got: [] }; [1, 2, 3].forEach(function (n) { var d = S.day[n]; if (d && d.done) { var t = S.gan.days[d.done] || (S.gan.days[d.done] = { b: [], u: [] }); t.b.push('kuku' + n); } }); save(); }

  /* ---------- 共通 ---------- */
  var DAYS = {
    1: { name: 'ゆきの そうげん', foes: [['yukislime', 'ゆきスライム', 3, 1], ['obake', 'こごえおばけ', 3, 1], ['slime', 'おおスライム', 4, 1.35]], yoru: [['penguin', 'いたずらペンギン', 3, 1], ['kitsune', 'ばけぎつね', 3, 1.05]], intro: 'ゆきの そうげんに、ひかる とびらが あらわれた。\nまものを たおして、1つめの「ひかりの かぎ」を 見つけよう！' },
    2: { name: 'こおりの どうくつ', foes: [['koobake', 'こおりおばけ', 3, 1], ['fukurou', 'ふぶきの まほうつかい', 3, 1], ['golem', 'こおりゴーレム', 4, 1.12]], yoru: [['yukidaruma', 'ゆきだるま ばんにん', 3, 1.05], ['koobake', 'ひそひそ おばけ', 3, 1]], intro: 'かぎが ひかって、どうくつの 入口を てらしている。\n2つめの かぎは この おくだ！' },
    3: { name: 'ドラゴンの 山', foes: [['iwagolem', 'いわゴーレム', 3, 1.08], ['fukurou2', 'ほのおの まほうつかい', 3, 1], ['dragon', 'やまの ドラゴン', 4, 1.12]], yoru: [['robo', 'まいごの ロボ', 3, 1], ['kinslime', 'きんぴか スライム', 3, 1.1]], intro: 'さいごの かぎは、ドラゴンが まもっているらしい。\nここまで きた きみなら だいじょうぶ！' }
  };
  var FRIEND = 'ドラゴンは さみしくて、かぎを かくしていたみたい。\n「いっしょに あそんで くれる？」 ちびドラゴンが なかまに なった！';
  var timer = 0, cur = 0, alive = 0, atHome = false;   // alive：画面が かわったら 前の つづきを とめる
  function run(n) { cur = n; timer = Date.now(); }
  function pause() { if (cur) clock(cur); timer = 0; cur = 0; }
  function clock(n) { if (timer) { dd(n).sec += Math.min(1200, Math.round((Date.now() - timer) / 1000)); timer = Date.now(); save(); } }
  function head(t) { document.getElementById('ttl').textContent = t; coin(0); }
  function coin(n) { var e = document.getElementById('coin'); if (n) { S.coin += n; save(); if (n > 0) Oto.coin(); e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } e.textContent = '🪙 ' + S.coin; }
  function later(fn, ms) { var a = alive; setTimeout(function () { if (a === alive) fn(); }, ms); }
  function show(html) { alive++; atHome = false; app.innerHTML = html; app.scrollTop = 0; }
  function pets() { Stage.st.pets = S.eq.pet ? [S.eq.pet] : []; Stage.st.hero.eq = S.eq; }
  function talk(msg, btn, fn) { show('<div class="msg">' + msg + '</div><div class="row"><button class="big">' + btn + '</button></div>'); $('.big').onclick = function () { Oto.pon(4); fn(); }; }
  function toast(t) { var e = document.createElement('div'); e.className = 'toast'; e.textContent = t; var o = document.querySelectorAll('.toast').length; e.style.top = 70 + o * 64 + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 3600); }
  /* がんばりカレンダーの ○を ぬる。勉・運が そろったら コイン10、ステージクリアで ガチャけん */
  function gday() { return S.gan.days[today()] || { b: [], u: [] }; }
  function mark(k, id) {
    var t = gday(), was = t.b.length && t.u.length; S.gan.days[today()] = t; if (t[k].indexOf(id) >= 0) return; t[k].push(id); save();
    if (t[k].length === 1) toast('🗓️ カレンダーの「' + (k === 'b' ? '勉' : '運') + '」に ○が ついた！');
    if (!was && t.b.length && t.u.length) { toast('🎉 きょうの ○が そろった！ コイン 10まい'); coin(10); }
    stamps();
  }
  function stamps() { var cs = Gan.cells(S.gan.days, S.gan.base); for (var s = 0; s < 6; s++) if (S.gan.got.indexOf(s) < 0 && Gan.cleared(cs, s)) { S.gan.got.push(s); if (rest().length > S.tk) { S.tk++; toast(Gan.ST[s][1] + ' ' + Gan.ST[s][0] + 'の ステージ クリア！ ガチャけん 1まい'); } else { coin(60); toast(Gan.ST[s][1] + ' ' + Gan.ST[s][0] + 'の ステージ クリア！ コイン 60まい'); } save(); } }
  function icons() { app.querySelectorAll('canvas[data-ic]').forEach(function (c) { var a = c.dataset.ic.split(','); c.width = c.height = 128; Chara.icon(c, a[0], a[1], {}); }); }
  function pic(slot, id) { return '<canvas data-ic="' + slot + ',' + id + '"></canvas>'; }

  /* ---------- ちず ---------- */
  function home(m) {
    pause(); hush(); Stage.off(false); Stage.clear(); Stage.bg(0, new Date().getHours() >= 16 || new Date().getHours() < 5); Stage.foe(null); pets(); head('ふゆの だいぼうけん'); Oto.bgm('chizu');
    var now = 0, nowY = 0, h = '', n, keys = 0;
    for (n = 1; n <= 3; n++) { if (dd(n).done) keys++; else if (isOpen(n) && !now) now = n; if (isOpen(n) && !dd('y' + n).done && !nowY) nowY = n; }
    function b(n, y) { var d = dd(y ? 'y' + n : n), op = isOpen(n), all = y ? 2 : 3; return '<button data-n="' + n + '" data-y="' + (y ? 1 : '') + '" class="' + (d.done ? 'done' : !op ? 'lock' : (y ? nowY === n && now !== n : now === n) ? 'now' : '') + '">' + (y ? '🌙 ゆうがた' : '☀️ あさ') + '<small>' + (d.done ? 'クリア！' : !op ? '🔒' : d.step ? 'つづき ' + d.step + '／' + all : y ? '英語・体育' : '九九・かん字') + '</small></button>'; }
    for (n = 1; n <= 3; n++) h += '<div class="day ' + (isOpen(n) ? '' : 'lock') + '"><p><span>' + n + '日目</span>' + (dd(n).done ? ' 🗝️' : '') + (dd('y' + n).done ? ' 🎫' : '') + '</p><b>' + DAYS[n].name + '</b><div>' + b(n) + b(n, 1) + '</div></div>';
    var msg = typeof m === 'string' ? m : now ? (dd(now).step ? 'おかえり！ つづきから はじめよう。' : now + '日目の ぼうけんに 出かけよう！') : nowY ? 'あさの ぼうけん クリア！ 🌙ゆうがたの ぼうけんで ガチャけんを もらおう。' : keys === 3 ? 'ひかりの かぎが 3つ そろった！ きみは ほんものの ゆうしゃだ！' : 'きょうの ぼうけんは おしまい。よく がんばったね！ つぎの ばしょは、あした ひらくよ。';
    var w = waits().length;
    show('<div class="msg low">' + msg + '</div>' + ganBar() + '<div class="days">' + h + '</div><div class="row menu"><button class="big sub" id="tetu">🧹 おてつだい・うんどう' + (w ? '<em>' + w + '</em>' : '') + '</button><button class="big sub" id="gacha">🎁 ガチャ' + (S.tk ? '<em>けん ' + S.tk + '</em>' : '') + '</button><button class="big sub" id="shop">🎒 おみせ・そうび</button></div><div class="foot"><button id="oya">おうちの人へ</button>　書き順データ：KanjiVG（CC BY-SA 3.0）　ver ' + VER + '</div>');
    atHome = true;
    app.querySelectorAll('.day button').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n, y = b.dataset.y;
      if (!isOpen(n)) { $('.msg').textContent = dd(n - 1).done ? 'ここは あした ひらくよ。おたのしみに！' : n - 1 + '日目の「☀️あさ」を クリアすると、つぎの日に ひらくよ。'; return Oto.oshii(); }
      if (dd(y ? 'y' + n : n).done) { $('.msg').textContent = y ? 'ここは もう クリアしたよ。うんどうは まいにち できるよ！' : DAYS[n].name + 'の かぎは もう 手に入れたよ！'; return Oto.pon(2); }
      Oto.pon(4); if (y) start2(n); else start(n); }; });
    $('#gan').onclick = function () { Oto.pon(4); gan(); }; $('#shop').onclick = shop; $('#oya').onclick = oya; $('#tetu').onclick = function () { Oto.pon(4); tetudai(); }; $('#gacha').onclick = function () { Oto.pon(4); gacha(); };
  }
  function start(n) { head(n + '日目 ☀️ ' + DAYS[n].name); Stage.off(false); Stage.clear(); Stage.bg(n); pets(); run(n); var s = dd(n).step; Oto.bgm(s ? 'shizuka' : 'tatakai'); if (s === 0) talk(DAYS[n].intro, 'すすむ！', function () { battle(n); }); else if (s === 1) kanjiIntro(n); else if (s === 2) doorIntro(n); else clear(n); }
  function stepDone(n, s) { dd(n).step = s; clock(n); save(); if (n > 0) mark('b', ['', 'kuku', 'kanji', 'nazo'][s] + n); else if (s === 1) mark('b', 'eigo' + n); }

  /* ---------- たたかい（九九と えいごで 共通） ---------- */
  function fight(o) {
    var foes = o.foes.slice(), qs = o.qs, left = 0, name = '', back = [], total = 0, re = false;
    function nextFoe() {
      if (!foes.length) { if (!back.length) return o.end(total); foes.push(['slime', 'おさらいスライム', back.length, 1]); qs = back; back = []; re = true; }
      var f = foes.shift(); left = f[2]; name = f[1]; Stage.foe({ kind: f[0], name: f[1], hp: f[2], size: f[3] });
      talk(re ? 'さっきの もんだいが、おさらいスライムに なって あらわれた！\nもう 1回 ちょうせんだ！' : name + 'が あらわれた！\n' + o.cry, 'たたかう！', ask);
    }
    function ask() {
      var q = qs.shift(), miss = 0, lock = false;
      show('<div class="msg"><div class="q">' + q.html + '</div><div class="h">' + (q.pre || '') + '</div></div><div class="cs' + (q.pics ? ' pics' : '') + '">' + q.cs.map(function (c, i) { return '<button data-i="' + i + '">' + c.h + '</button>'; }).join('') + '</div>');
      if (q.open) q.open();
      app.querySelectorAll('.cs button').forEach(function (b) { b.onclick = function () {
        if (lock || b.classList.contains('ng')) return;
        if (!q.cs[+b.dataset.i].ok) { miss++; b.classList.add('ng'); Oto.oshii(); $('.h').innerHTML = 'おしい！ ' + (miss === 1 ? q.hint1 : q.hint2); if (q.open) q.open(); return; }
        lock = true; b.classList.add('ok'); Oto.hit(); Stage.attack(); coin(o.coin); total++; left--;
        $('.q').innerHTML = q.fin; $('.h').textContent = q.after;
        if (miss) { o.miss[q.key] = (o.miss[q.key] || 0) + 1; if (!re && back.length < 3) back.push(q); } else if (o.miss[q.key] > 0 && !re) o.miss[q.key]--;
        save(); function go() { if (left > 0) ask(); else { Oto.win(); talk(name + 'を たおした！', 'つぎへ', nextFoe); } }
        if (q.talk) later(function () { q.talk(); $('.cs').outerHTML = '<div class="row"><button class="big">言えた！ つぎへ</button></div>'; $('.big').onclick = function () { hush(); Oto.pon(4); go(); }; }, 900); else later(go, 1300);
      }; });
    }
    Oto.bgm('tatakai'); nextFoe();
  }
  function battle(n) {
    var qs = M.kukuSet(n, S.miss).map(function (q) { return { key: q.key, html: q.a + ' × ' + q.b + ' ＝ ？<small>' + q.yomi + '</small>', cs: q.choices.map(function (v) { return { h: v, ok: v === q.ans }; }), hint1: q.hint1, hint2: q.hint2, fin: q.a + ' × ' + q.b + ' ＝ ' + q.ans, after: q.yomiAll + '！' }; });
    fight({ foes: DAYS[n].foes, qs: qs, coin: 3, miss: S.miss, cry: 'こたえを えらんで こうげきだ！', end: function (t) { stepDone(n, 1); Stage.foe(null); Stage.cheer(); Oto.win(); talk('九九バトル クリア！ コインを ' + t * 3 + 'まい 手に入れた。\nおや？ とびらに「かん字の ふういん」が かかっている。', 'ふういんを とく', function () { kanjiIntro(n); }); } });
  }

  /* ---------- 🌙 ゆうがた：えいごバトル → うんどう ---------- */
  var SY = window.speechSynthesis, duckT = 0;
  function voice() { try { var v = SY.getVoices(); if (!v.length) return null; return v.filter(function (x) { return /^en[-_]US/i.test(x.lang) && /Samantha|Ava|Allison/i.test(x.name); })[0] || v.filter(function (x) { return /^en[-_]US/i.test(x.lang); })[0] || v.filter(function (x) { return /^en/i.test(x.lang); })[0] || false; } catch (e) { return false; } }
  if (SY) try { SY.getVoices(); } catch (e) {}
  function canSay() { return S.snd && !!SY && !!window.SpeechSynthesisUtterance && voice() !== false; }
  function hush() { clearTimeout(duckT); Oto.duck(false); try { if (SY) SY.cancel(); } catch (e) {} }
  function say(w) { if (!canSay()) return; try { hush(); var u = new SpeechSynthesisUtterance(w), v = voice(); u.lang = 'en-US'; if (v) u.voice = v; u.rate = 0.8; Oto.duck(true); u.onend = u.onerror = function () { Oto.duck(false); }; duckT = setTimeout(function () { Oto.duck(false); }, 3500); SY.speak(u); } catch (e) { Oto.duck(false); } }
  function epic(v) { if (typeof v === 'number') { var h = ''; for (var i = 0; i < v; i++) h += '<i></i>'; return '<span class="kz">' + h + '</span>'; } return v[0] === '#' ? '<span class="iro" style="background:' + v + '"></span>' : v; }
  function eq2q(q) {
    var w = q.w, t = q.t, kana = w && '「' + w[0] + '」' + w[1], ear = '<button class="ear">🔊 もう1回 きく</button>', silent = !canSay();
    if (t === 'abc') return { key: q.key, html: '<b class="en">' + q.big + '</b><small>小文字は どれ？</small>', cs: q.cs.map(function (c) { return { h: '<span class="en">' + c + '</span>', ok: c === q.ans }; }), hint1: 'アルファベットの うたで じゅんばんを おもいだして みよう。', hint2: '大文字の「' + q.big + '」と にている 形を さがそう。', fin: '<span class="en">' + q.big + '　' + q.ans + '</span>', after: '大文字と 小文字が そろった！ 声に 出して 言ってみよう', talk: function () { say(q.ans); } };
    var o = { key: q.key, pics: t === 'kiku', cs: q.cs.map(function (c) { return { h: t === 'kiku' ? epic(c[3]) : '<span class="en">' + c[0] + '</span>', ok: c[0] === w[0] }; }), fin: '<span class="en">' + w[0] + '</span><small>' + w[1] + '（' + w[2] + '）</small>', after: 'まねして 言ってみよう！', talk: function () { say(w[0]); } };
    if (t === 'kiku') { o.html = silent ? '<span class="en">' + w[0] + '</span><small>' + w[1] + '</small>' : 'どれかな？ ' + ear; o.hint1 = '' + kana + 'って 言っているよ。'; o.hint2 = 'いみは「' + w[2] + '」だよ。'; o.pre = silent ? 'あう 絵を えらぼう' : ''; o.open = function () { var e = $('.ear'); if (e) { e.onclick = function () { say(w[0]); }; say(w[0]); } }; }
    else { o.html = '<span class="ep">' + epic(w[3]) + '</span><small>えいごで どれ？</small>'; o.hint1 = w[2] + 'は「' + w[1] + '」。さいしょの 文字は ' + w[0][0] + ' だよ。'; o.hint2 = 'こたえは ' + w[0] + '。よく 見て えらぼう。'; }
    return o;
  }
  function start2(n) { var k = 'y' + n; head(n + '日目 🌙 ' + DAYS[n].name); Stage.off(false); Stage.clear(); Stage.foe(null); Stage.bg(n, true); pets(); run(k); Oto.bgm('tatakai');
    if (dd(k).step === 0) talk('夕ぐれの ' + DAYS[n].name + '。まものたちが えいごで しゃべっている！\nきょうの ことばは「' + EIGO[n].name + '」。音を よく きこう！', 'すすむ！', function () { eigo(n); }); else if (dd(k).step === 1) undouIntro(n); else clear2(n); }
  function eigo(n) { fight({ foes: DAYS[n].yoru, qs: eigoSet(n, S.emiss).map(eq2q), coin: 5, miss: S.emiss, cry: 'えいごの わざで こうげきだ！', end: function (t) { stepDone('y' + n, 1); Stage.foe(null); Stage.cheer(); Oto.win(); talk('えいごバトル クリア！ コインを ' + t * 5 + 'まい 手に入れた。\nさいごは うんどうで 力を つけよう！', 'うんどうを えらぶ', function () { undouIntro(n); }); } }); }
  function undouIntro(n) { undouList('どの うんどうを する？ 1つ えらんでね。', function () { stepDone('y' + n, 2); clear2(n); }, n); }
  function clear2(n) { var k = 'y' + n, d = dd(k), m = ''; pause(); hush(); Stage.off(false); Stage.clear(); Stage.bg(n, true); Stage.foe({ kind: 'takara', name: '', hp: 0, size: 1.1, friend: true }); pets();
    if (!d.done) { d.done = today(); d.step = 2; if (rest().length) { S.tk++; coin(20); m = 'ガチャけん 1まいと コイン 20まい！'; } else { coin(60); m = 'コイン 60まい！'; } save(); }
    later2(); Oto.win(); talk('ゆうがたの ぼうけん クリア！\nたからばこから ' + (m || 'たからものが 出た！'), rest().length && S.tk ? 'ガチャを ひく！' : 'ちずに もどる', rest().length && S.tk ? gacha : home); }
  function later2() { Stage.cheer(); setTimeout(function () { Stage.open(); }, 500); }

  /* ---------- うんどう ---------- */
  var U_COIN = 15, U_MAX = 3;
  function uCount() { var l = lg(); return UNDOU.filter(function (u) { return l[u.id]; }).length; }
  function uCards() { var l = lg(); return UNDOU.map(function (u) { return '<button data-u="' + u.id + '" class="' + (l[u.id] ? 'on' : '') + '"><i>' + u.ic + '</i>' + u.name + '<br><small>' + (l[u.id] ? '💮 きょう できた' : uCount() < U_MAX ? '🪙 ' + U_COIN : 'コインは また あした') + '</small></button>'; }).join(''); }
  function uBind(fin, n) { app.querySelectorAll('[data-u]').forEach(function (b) { b.onclick = function () { Oto.pon(4); undou(UNDOU.filter(function (u) { return u.id === b.dataset.u; })[0], fin, n); }; }); }
  function undouList(msg, fin, n) { Stage.off(false); Stage.clear(); Stage.foe(null); show('<div class="msg low">' + msg + '</div><div class="shop">' + uCards() + '<button id="ato"><i>🏠</i>あとで やる<br><small>ここから つづけられるよ</small></button></div>'); uBind(fin, n); $('#ato').onclick = function () { home(); }; }
  function undou(u, fin, n) {
    Stage.off(false); Stage.clear(); Stage.foe(null); Stage.bg(n || 0, !!n); Stage.st.pets = []; Stage.sport(u.id); Oto.bgm('tatakai'); head(u.ic + ' ' + u.name);
    var last = u.n ? 'できた！' : '行ってきた！';
    show('<div class="msg"><div class="q num">' + u.goal + '</div><div class="h">⚠️ ' + u.safe + '</div></div><div class="row">' + (u.n ? '<button class="big" id="go">スタート</button>' : '') + '<button class="big ' + (u.n ? 'sub' : '') + '" id="ok">' + last + '</button><button class="big sub" id="bk">もどる</button></div>');
    var q = $('.q'); q.classList.add('goal');
    $('#bk').onclick = function () { Stage.clear(); pets(); if (n) undouIntro(n); else tetudai(); };
    $('#ok').onclick = function () { var l = lg(), c = !l[u.id] && uCount() < U_MAX; Stage.clear(); pets(); if (!l[u.id]) l[u.id] = 1; save(); if (c) coin(U_COIN); mark('u', u.id); Oto.win(); Stage.cheer(); talk('よく がんばったね！ ' + u.name + ' できた！' + (c ? '\nコイン ' + U_COIN + 'まい 手に入れた！' : '\nからだが つよくなった！'), 'つぎへ', fin || tetudai); };
    if (!u.n) return;
    $('#go').onclick = function () { alive++; var set = 1, all = u.set || 1; this.textContent = 'さいしょから'; q.classList.remove('goal'); ready(3);
      function ready(i) { if (i === 0) { q.textContent = 'スタート！'; Oto.count(true); return later(function () { beat(1); }, 700); } q.innerHTML = (all > 1 ? '<small>' + set + '回目　</small>' : '') + i; Oto.count(); later(function () { ready(i - 1); }, 900); }
      function beat(i) { q.innerHTML = i + '<small>／' + u.n + u.tan + (all > 1 ? '　' + set + '回目' : '　じぶんの ペースで いいよ') + '</small>'; Oto.tick(i % 5 === 0); later(function () { if (i < u.n) beat(i + 1); else if (set < all) { set++; q.innerHTML = 'ひとやすみ…'; Oto.seikai(); later(function () { ready(3); }, 3500); } else { q.textContent = 'やったね！'; Oto.seikai(); Stage.cheer(); $('#ok').classList.remove('sub'); } }, u.beat); }
    };
  }

  /* ---------- がんばりカレンダー ---------- */
  function maru(c, x) { return '<s class="b' + (c && c.b ? ' on' : '') + '">勉</s><s class="u' + (c && c.u ? ' on' : '') + '">運</s>' + (x ? '<s class="x' + (c && c.x ? ' on' : '') + '">＋1</s>' : ''); }
  function ganNow() { var cs = Gan.cells(S.gan.days, S.gan.base), l = cs[cs.length - 1], t = l && l.d === today(), i = Math.min(Gan.ALL - 1, t ? cs.length - 1 : cs.length); return { cs: cs, i: i, c: t ? l : null, fin: cs.length >= Gan.ALL && !t }; }
  function ganBar() { var g = ganNow(), s = Gan.ST[Math.floor(g.i / 7)]; return '<button id="gan" style="--c:' + s[2] + ';--l:' + s[3] + '"><b>🗓️ がんばりカレンダー</b><span>' + s[1] + ' ' + (g.i + 1) + '日目</span>' + (g.fin ? '<span>40日 クリア！</span>' : '<span class="mr">' + maru(g.c, Gan.boss(g.i)) + '</span>') + '</button>'; }
  function gan(m, view) {
    pause(); hush(); Stage.off(true); head('カレンダー'); Oto.bgm('chizu'); stamps();
    var g = ganNow(), now = Math.floor(g.i / 7), v = view === undefined ? now : view, st = Gan.ST[v], lv = Gan.ST[now][4], t = gday(), h = '', i, half = g.cs.filter(function (c) { return !c.ok && c.d !== today(); }).length;
    for (i = v * 7; i < v * 7 + Gan.size(v); i++) { var c = g.cs[i], b = Gan.boss(i), me = i === g.i && !g.fin; h += '<div class="gd' + (c && c.ok ? ' ok' : '') + (me ? ' me' : '') + '"><b>' + (i + 1) + '</b><small>' + (i === Gan.ALL - 1 ? 'ゴール！' : b ? 'ボスの日' : me ? 'きょう' : c ? c.kami ? '紙で できた' : +c.d.slice(5, 7) + '/' + +c.d.slice(8) : '') + '</small><p>' + maru(c, b) + '</p></div>'; }
    show('<div class="msg low">' + (typeof m === 'string' ? m : t.b.length && t.u.length ? 'きょうの ○が そろった！ すごい！' : t.b.length ? '「勉」が できた！ あとは うんどうを 1つで、きょうの ○が そろうよ。' : t.u.length ? '「運」が できた！ あとは べんきょうを 1つで、きょうの ○が そろうよ。' : 'べんきょう 1つと うんどう 1つで ○が そろうよ。休んだ日が あっても、つづきから すすめる！') + (half ? '<br><small>△の日が ' + half + 'こ。おなじ日に 2つめを やると、△も ○に かわるよ。</small>' : '') + '</div><div class="scr"><div class="gst">' + Gan.ST.map(function (s, i) { return '<button data-v="' + i + '" style="--c:' + s[2] + '" class="' + (i === v ? 'on' : '') + '">' + s[1] + ' ' + s[0] + (Gan.cleared(g.cs, i) ? ' 👑' : '') + '</button>'; }).join('') + '</div><div class="gds" style="--c:' + st[2] + ';--l:' + st[3] + '">' + h + '</div><div class="row menu"><button class="big" id="gq">⚔️ ぼうけんで「勉」</button><button class="big" id="gu">🏃 うんどうで「運」</button></div><h3>📚 紙の べんきょうでも「勉」が つくよ　<small>Lv.' + lv + '　🪙 5（1日 3つまで）</small></h3><div class="shop three">' + Gan.BEN.map(function (b) { var on = t.b.indexOf(b[0]) >= 0; return '<button data-b="' + b[0] + '" class="' + (on ? 'on' : '') + '"><i>' + b[2] + '</i>' + b[1] + '<br><small>' + (on ? '💮 きょう できた' : b[3][lv - 1]) + '</small></button>'; }).join('') + '</div></div>');
    app.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { Oto.pon(2); gan(m, +b.dataset.v); }; });
    $('#gq').onclick = function () { Oto.pon(4); home('☀️あさか 🌙ゆうがたの ぼうけんを えらぼう！'); }; $('#gu').onclick = function () { Oto.pon(4); undouList('どの うんどうを する？ 1つ えらんでね。', function () { gan(); }); };
    var arm = ''; app.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { var id = b.dataset.b, x = Gan.BEN.filter(function (e) { return e[0] === id; })[0]; if (t.b.indexOf(id) >= 0) { $('.msg').textContent = x[1] + 'は きょう もう できたよ！'; return Oto.pon(1); }
      if (arm !== id) { arm = id; app.querySelectorAll('[data-b]').forEach(function (e) { e.classList.toggle('wait', e === b); }); b.querySelector('small').textContent = 'ほんとうに できたら もう1回 おしてね'; return Oto.pon(3); }
      var n = Gan.BEN.filter(function (e) { return t.b.indexOf(e[0]) >= 0; }).length; if (n < 3) coin(5); Oto.hanko(); mark('b', id); gan('よく がんばったね！ ' + x[1] + ' できた！'); }; });
  }

  /* ---------- おてつだい ---------- */
  function waits() { var a = []; Object.keys(S.log).sort().forEach(function (d) { TETSUDAI.forEach(function (t) { if (S.log[d][t.id] === 'wait') a.push([d, t]); }); }); return a; }
  function tetudai(m) {
    pause(); hush(); Stage.off(true); head('おてつだい・うんどう'); Oto.bgm('chizu'); var l = lg(), w = waits();
    show('<div class="msg low">' + (typeof m === 'string' ? m : 'おてつだいを したら「やったよ！」を おしてね。おうちの人の ハンコで コインが もらえるよ。') + '</div><div class="scr"><h3>🧹 おてつだい</h3><div class="shop three">' + TETSUDAI.map(function (t) { var s = l[t.id]; return '<button data-t="' + t.id + '" class="' + (s === 'ok' ? 'on' : s ? 'wait' : '') + '"><i>' + t.ic + '</i>' + t.name + '　🪙 ' + t.coin + '<br><small>' + (s === 'ok' ? '💮 ハンコを もらった！' : s ? 'ハンコまち（もう1回で とりけし）' : t.ex) + '</small>' + (s ? '' : '<b class="yatta">やったよ！</b>') + '</button>'; }).join('') + '</div>' + (w.length ? '<div class="card stamp"><b>おうちの人へ：ボタンを 2びょう ながおしで ハンコ</b>' + w.map(function (x, i) { return '<button class="hold" data-w="' + i + '"><span></span><u>' + x[1].ic + ' ' + x[1].name + (x[0] === today() ? '' : '（' + +x[0].slice(5, 7) + '/' + +x[0].slice(8) + '）') + '　💮 ハンコを おす</u></button>'; }).join('') + '</div>' : '') + '<h3>🏃 うんどう　<small>コインは 1日 ' + U_MAX + 'つまで（あと ' + Math.max(0, U_MAX - uCount()) + '）</small></h3><div class="shop">' + uCards() + '</div></div>');
    uBind(null, 0);
    app.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { var t = TETSUDAI.filter(function (x) { return x.id === b.dataset.t; })[0], l = lg(); if (l[t.id] === 'ok') { $('.msg').textContent = 'きょうの ' + t.name + 'は もう ハンコを もらったよ。ありがとう！'; return Oto.pon(2); } if (l[t.id]) { delete l[t.id]; save(); Oto.oshii(); return tetudai(t.name + 'を とりけしたよ。'); } l[t.id] = 'wait'; save(); Oto.seikai(); tetudai('ありがとう！ おうちの人に ハンコを おしてもらおう。'); }; });
    app.querySelectorAll('.hold').forEach(function (b) { var tm = 0; function up() { clearTimeout(tm); b.classList.remove('dn'); } b.oncontextmenu = function (e) { e.preventDefault(); };
      b.addEventListener('pointerdown', function () { b.classList.add('dn'); clearTimeout(tm); tm = setTimeout(function () { if (!b.isConnected) return; var x = w[+b.dataset.w]; if (S.log[x[0]][x[1].id] !== 'wait') return; S.log[x[0]][x[1].id] = 'ok'; Oto.hanko(); coin(x[1].coin); tetudai('💮 ハンコを もらった！ ' + x[1].name + 'の コイン ' + x[1].coin + 'まい！'); }, 1800); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { b.addEventListener(e, up); }); });
  }

  /* ---------- ガチャ（おなじものは 出ない・お金は かからない） ---------- */
  var G_COST = 40;
  function rest() { return GACHA.filter(function (g) { return !S.own[g[1]]; }); }
  function gacha(m) {
    pause(); hush(); Stage.off(false); Stage.clear(); Stage.bg(0, false); Stage.foe({ kind: 'gacha', name: '', hp: 0, size: 1.12, friend: true }); pets(); head('ガチャ'); Oto.bgm('chizu'); var r = rest().length;
    show('<div class="msg low">' + (typeof m === 'string' ? m : r ? 'なにが 出るかな？ ぜんぶ 当たり！ おなじものは 出ないよ。のこり ' + r + 'こ。' : '16こ ぜんぶ あつまった！ すごい コレクションだ！') + '</div>' + (r ? '<div class="row">' + (S.tk ? '<button class="big" id="tk">🎫 ガチャけんで ひく（' + S.tk + 'まい）</button>' : '') + '<button class="big ' + (S.tk ? 'sub' : '') + '" id="cn">🪙 ' + G_COST + 'まいで ひく</button></div>' : '') + '<div class="scr"><div class="shop five">' + GACHA.map(function (g, i) { var own = S.own[g[1]], on = S.eq[g[0]] === g[1]; return '<button data-g="' + i + '" class="' + (on ? 'on' : own ? '' : 'no') + '">' + (own ? pic(g[0], g[1]) + g[2] + (on ? '<br><small>そうび中</small>' : '') : '<i>❔</i>') + '</button>'; }).join('') + '</div></div>'); icons();
    if ($('#tk')) $('#tk').onclick = function () { draw(true); }; if ($('#cn')) $('#cn').onclick = function () { draw(false); };
    app.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { var g = GACHA[+b.dataset.g]; if (!S.own[g[1]]) { $('.msg').textContent = 'なにかな？ ガチャで 会えるよ。'; return Oto.pon(1); } wear(g[0], g[1]); Oto.pon(4); gacha(g[2] + (S.eq[g[0]] ? 'を そうびした！' : 'を はずしたよ。')); }; });
  }
  function wear(slot, id) { if (S.eq[slot] === id) delete S.eq[slot]; else S.eq[slot] = id; save(); }
  function draw(tk) {
    var a = rest(); if (!a.length || (tk && S.tk < 1)) return; if (!tk && S.coin < G_COST) { Oto.oshii(); $('.msg').textContent = 'あと ' + (G_COST - S.coin) + 'まいで ひけるよ！ ぼうけんや おてつだいで あつめよう。'; return; }
    var g = a[Math.floor(Math.random() * a.length)]; S.own[g[1]] = 1; if (tk) { S.tk--; save(); } else coin(-G_COST);
    show('<div class="msg">ガラガラ ガラ……\nなにが 出るかな？</div>'); Oto.gara(); var al = alive;
    Stage.gacha(GACHA.indexOf(g), function () { if (al !== alive) return; Oto.paka(); Stage.cheer();
      show('<div class="msg low">パカッ！ 「' + g[2] + '」が 出た！</div><div class="get">' + pic(g[0], g[1]) + '</div><div class="row"><button class="big" id="we">そうびする</button><button class="big sub" id="nx">ガチャに もどる</button></div>'); icons();
      $('#we').onclick = function () { S.eq[g[0]] = g[1]; save(); Oto.pon(4); gacha(g[2] + 'を そうびした！'); }; $('#nx').onclick = function () { Oto.pon(2); gacha(); }; });
  }

  /* ---------- ② かん字の ふういん ---------- */
  function kanjiIntro(n) { Stage.off(false); Oto.bgm('shizuka'); Stage.foe(null); talk('かん字を 書き順どおりに なぞると、ふういんが とけるよ。\nきょうは 3字。ゆっくりで だいじょうぶ！', 'はじめる', function () { kanji(n, 0, 1, 0); }); }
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
        if (ms) S.kmiss[k] = (S.kmiss[k] || 0) + ms; coin(10); Oto.seikai(); clock(n);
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
  function doorIntro(n) { Stage.off(false); Oto.bgm('shizuka'); Stage.foe({ kind: 'takara', name: '', hp: 0, size: 1.05, friend: true }); talk('ひらめきの とびらだ！\nなぞを 4つ とくと、たからばこが ひらくよ。', 'なぞを とく', function () { door(n, 0); }); }
  function door(n, i) {
    var p = M.HIRAMEKI[n][i], a = M.answerOf(p), cs = M.choicesOf(p), miss = 0, lock = false; Stage.off(true); if (!timer) run(n);
    show('<div class="msg" style="min-height:92px"><div>なぞ ' + (i + 1) + '／4　' + p.q + '</div><div class="h" style="text-align:left"></div></div><div class="pz">' + board(p) + '</div><div class="cs" style="flex:none;height:120px"></div>');
    cs.forEach(function (v) { var b = document.createElement('button'); b.innerHTML = typeof v === 'object' ? fig(v) : v; $('.cs').appendChild(b);
      b.onclick = function () { if (lock || b.classList.contains('ng')) return;
        if (!M.same(v, a)) { miss++; b.classList.add('ng'); Oto.oshii(); $('.h').textContent = 'おしい！ ヒント：' + p.hint; return; }
        lock = true; b.classList.add('ok'); Oto.seikai(); coin(10); app.querySelectorAll('.hole').forEach(function (e) { e.innerHTML = typeof v === 'object' ? fig(v) : v + (p.t === 'tenbin' ? 'こ' : ''); });
        $('.h').textContent = 'ひらめいた！ ' + p.why; $('.cs').innerHTML = '<button class="big" style="grid-column:1/-1">' + (i < 3 ? 'つぎの なぞ' : 'たからばこを あける！') + '</button>'; $('.big').onclick = function () { if (i < 3) door(n, i + 1); else { stepDone(n, 3); clear(n); } }; }; });
  }

  /* ---------- クリア ---------- */
  function clear(n) {
    var d = dd(n); pause(); Stage.off(false); Stage.clear(); Stage.foe(n === 3 ? { kind: 'dragon', name: '', hp: 0, size: 1, friend: true } : { kind: 'takara', name: '', hp: 0, size: 1.1, friend: true });
    if (!d.done) { d.done = today(); coin(30); if (n === 3) { S.own.dragon = 1; S.eq.pet = 'dragon'; } save(); }
    pets(); if (n === 3) Stage.st.pets = []; later2(); Oto.win(); Oto.bgm('chizu');
    talk(n + 'つめの「ひかりの かぎ」を 手に入れた！ コイン 30まい！' + (n === 3 ? '\n' + FRIEND : dd('y' + n).done ? '\nきょうの ぼうけんは ここまで。よく がんばったね！' : '\nよく がんばったね！ 🌙ゆうがたの ぼうけんも まっているよ。'), 'ちずに もどる', home);
  }

  /* ---------- おみせ・そうび ---------- */
  var SHOP = [['boushi', 'santa', 'サンタぼうし', 60], ['boushi', 'oukan', 'おうかん', 150], ['ken', 'honoo', 'ほのおの けん', 80], ['ken', 'koori', 'こおりの けん', 120], ['pet', 'slime', 'なかま スライム', 100], ['pet', 'obake', 'なかま おばけ', 120], ['pet', 'robo', 'なかま ロボ', 160], ['pet', 'dragon', 'ちびドラゴン', 0]];
  function shop(m) {
    pause(); hush(); Stage.off(false); Stage.clear(); Stage.bg(0, false); Stage.foe(null); pets(); head('おみせ・そうび'); Oto.bgm('chizu');
    var all = SHOP.concat(GACHA.filter(function (g) { return S.own[g[1]]; }).map(function (g) { return [g[0], g[1], g[2], 0]; })), y = $('.scr') && typeof m === 'string' ? $('.scr').scrollTop : 0;
    show('<div class="msg low">' + (typeof m === 'string' ? m : 'いらっしゃい！ コインで すきな ものを えらんでね。') + '</div><div class="scr"><div class="shop">' + all.map(function (s, i) { var own = S.own[s[1]], on = S.eq[s[0]] === s[1], sec = !s[3] && !own; return '<button data-i="' + i + '" class="' + (on ? 'on' : own || (S.coin >= s[3] && !sec) ? '' : 'no') + '">' + (sec ? '<i>❔</i>ひみつの なかま' : pic(s[0], s[1]) + s[2]) + '<br><small>' + (on ? 'そうび中' : own ? 'もっている' : sec ? '3日目で 会える' : '🪙 ' + s[3]) + '</small></button>'; }).join('') + '</div></div>'); icons(); $('.scr').scrollTop = y;
    app.querySelectorAll('.shop button').forEach(function (b) { b.onclick = function () { var s = all[+b.dataset.i];
      if (!S.own[s[1]]) { if (!s[3]) return shop('だれに 会えるかは、おたのしみ！'); if (S.coin < s[3]) { Oto.oshii(); return shop('あと ' + (s[3] - S.coin) + 'まいで 買えるよ！'); } S.own[s[1]] = 1; S.eq[s[0]] = s[1]; coin(-s[3]); Oto.win(); shop(s[2] + 'を 手に入れた！'); Stage.cheer(); return; }
      wear(s[0], s[1]); Oto.pon(4); shop(s[2] + (S.eq[s[0]] ? 'を そうびした！' : 'を はずしたよ。')); }; });
  }

  /* ---------- おうちの人へ ---------- */
  function oya() {
    pause(); hush(); Stage.off(true); head('おうちの人へ');
    function mi(o, f) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).map(f || String).join('、') || 'なし'; }
    function tr(k, nm, all) { var d = dd(k); return '<tr><td>' + nm + '</td><td>' + (d.done ? 'クリア（' + d.done + '）' : d.step + '／' + all) + '</td><td>' + (d.sec ? '約' + Math.max(1, Math.round(d.sec / 60)) + '分' : '−') + '</td></tr>'; }
    var names = {}; TETSUDAI.concat(UNDOU).forEach(function (t) { names[t.id] = t.name; });
    var lgs = Object.keys(S.log).filter(function (d) { return Object.keys(S.log[d]).length; }).sort().reverse().slice(0, 14).map(function (d) { return '<tr><td>' + d + '</td><td>' + Object.keys(S.log[d]).map(function (i) { return names[i] + (S.log[d][i] === 'wait' ? '（ハンコ待ち）' : ''); }).join('、') + '</td></tr>'; }).join('');
    show('<div class="card oya"><h2>きろく（この端末の中だけに残ります）</h2><table><tr><th>冒険</th><th>進み</th><th>使った時間</th></tr>' + [1, 2, 3].map(function (n) { return tr(n, n + '日目 ☀️あさ', 3) + tr('y' + n, n + '日目 🌙ゆうがた', 2); }).join('') + '</table><p>つまずいた九九：' + mi(S.miss, function (k) { return k.replace('x', '×'); }) + '（次の日に自動でもう一度出ます）<br>書き順で迷った漢字：' + mi(S.kmiss) + '<br>つまずいた英語：' + mi(S.emiss) + '</p>' + (lgs ? '<h2>お手伝い・運動（直近14日）</h2><table>' + lgs + '</table>' : '')
      + '<h2>がんばりカレンダー</h2><p>紙で進んだ日数：<button id="gm">−</button> <b id="gb">' + S.gan.base + '</b> 日 <button id="gp">＋</button><br>・紙の40日版の続きです。日付ではなく「やった日」で進むので、休んだ日があっても空白になりません。<br>・「勉」は九九・漢字・なぞ・英語の区切り1つ、または読書などの自己申告1つで付きます。「運」は運動1つで付きます。<br>・片方だけの日は△です。別の日に2つめをやると、自動で○になります。<br>・記録は端末ごとに別です。続けるときは同じ端末で遊んでください。</p><h2>見守りのポイント</h2><p>・朝と夕方は、どちらからでも、好きな時間に遊べます。次の日が開く条件は「朝」のクリアだけなので、夕方は休んでも大丈夫です。<br>・お手伝いは、本人が「やったよ！」を押したあと、おうちの方がボタンを約2秒長押しするとコインが入ります。<br>・運動は自己申告です。自転車と公園は必ず一緒に、自転車はヘルメットをかぶってください。<br>・ガチャは16個入りで、同じものは出ず、はずれもありません。お金はかかりません。<br>・時間制限はなく、間違えても何も減りません。区切りごとに保存されます。<br>・漢字は書き順だけを見ています。字の形は、その日の3字を紙に1回書いて見てあげてください。<br>・音が出ないときは、上の🎵（音楽）と🔊（効果音・英語の声）、端末の消音モードと音量を見てください。英語の声は端末の読み上げ機能を使います。</p><h2>設定</h2><button id="op">つぎの日を 今すぐ開く</button><button id="rs">きろくを 全部消す</button><p id="note"></p><p style="font-size:14px">絵・音楽・効果音はこのゲームのために作ったものです。<br>書き順データ：KanjiVG（© Ulrich Apel）を加工して使用。ライセンス CC BY-SA 3.0<br>https://kanjivg.tagaini.net　https://creativecommons.org/licenses/by-sa/3.0/</p></div>');
    function gb(k) { return function () { S.gan.base = Math.max(0, Math.min(39, S.gan.base + k)); save(); $('#gb').textContent = S.gan.base; }; } $('#gm').onclick = gb(-1); $('#gp').onclick = gb(1);
    $('#op').onclick = function () { if (!dd(1).done) { $('#note').textContent = '先に1日目の「あさ」をクリアしてください。'; return; } S.open = dd(2).done ? 3 : Math.max(2, S.open); save(); $('#note').textContent = S.open + '日目を開きました。'; };
    var arm = false; $('#rs').onclick = function () { if (!arm) { arm = true; this.textContent = '本当に消す（元に戻せません）'; return; } localStorage.removeItem(KEY); location.reload(); };
  }

  document.getElementById('bHome').onclick = function () { Oto.pon(2); home(); };
  var bs = document.getElementById('bSnd'), bb = document.getElementById('bBgm');
  function sn() { bs.textContent = S.snd ? '🔊' : '🔇'; bb.classList.toggle('no', !S.bgm); bb.setAttribute('aria-label', S.bgm ? 'おんがくを とめる' : 'おんがくを ならす'); Oto.set(S.snd, S.bgm); }
  bs.onclick = function () { S.snd = !S.snd; if (!S.snd) hush(); save(); sn(); }; bb.onclick = function () { S.bgm = !S.bgm; save(); sn(); }; sn();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hush(); if (timer) clock(cur); timer = 0; } else { if (cur) timer = Date.now(); if (atHome) home(); } });
  home();
})();
