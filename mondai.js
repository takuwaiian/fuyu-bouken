/* もんだい（九九・ひらめき）。画面には さわらない。tests/test.js でも つかう */
(function (g) {
  'use strict';
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- 九九 ---------- */
  function kuku(a, b) {
    var ans = a * b, y = g.KUKU_YOMI[a][b - 1].split(' ');
    var c = shuffle([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, ans + 2, ans + 10]).filter(function (v, i, l) { return v > 0 && v !== ans && l.indexOf(v) === i; });
    return {
      key: a + 'x' + b, a: a, b: b, ans: ans, yomi: y[0], yomiAll: y.join(' '), choices: shuffle([ans].concat(c.slice(0, 3))),
      hint1: b > 1 ? a + '×' + (b - 1) + '＝' + a * (b - 1) + '。そこに ' + a + 'を たすと？' : a + 'が 1つぶん だよ',
      hint2: 'となえてみよう：「' + y.join(' ') + '」'
    };
  }
  var DAN = { 1: [2, 5, 3], 2: [4, 6, 3], 3: [7, 8, 9] };
  // 10もん。まえに まちがえた式（miss）を さいだい3つ まぜる
  function kukuSet(day, miss) {
    var out = Object.keys(miss || {}).filter(function (k) { return miss[k] > 0; }).sort(function (p, q) { return miss[q] - miss[p]; }).slice(0, 3);
    var pool = DAN[day].map(function (a) { return shuffle([2, 3, 4, 5, 6, 7, 8, 9]).map(function (b) { return a + 'x' + b; }); }), i = 0;
    while (out.length < 10) { var k = pool[i % pool.length].shift(); i++; if (k && out.indexOf(k) < 0) out.push(k); }
    return shuffle(out).map(function (k) { var p = k.split('x'); return kuku(+p[0], +p[1]); });
  }

  /* ---------- ひらめき ---------- */
  var S = ['maru', 'sankaku', 'shikaku'], C = ['#E5483B', '#2F7BE0', '#F2B21B'];
  function z(s, c, n, r) { return { s: s, c: c, n: n || 1, r: r || 0 }; }
  function grid(fn) { var o = []; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) o.push(fn(r, c)); return o; }
  var KEI = grid(function (r, c) { return z(S[r], C[c]); });
  var KAZU = grid(function (r, c) { return z('hoshi', C[r], c + 1); });
  var LATIN = grid(function (r, c) { return z(S[(r + c) % 3], C[(r + 2 * c) % 3]); });
  function robo(start, cmds) {
    var x = start[0], y = start[1], v = { '→': [1, 0], '←': [-1, 0], '↑': [0, 1], '↓': [0, -1] };
    cmds.forEach(function (k) { x += v[k][0]; y += v[k][1]; }); return [x, y];
  }
  var HIRAMEKI = {
    1: [
      { t: 'narabi', q: '？に 入るのは どれ？', items: [z(S[0], C[0]), z(S[1], C[1]), z(S[1], C[1]), z(S[0], C[0]), z(S[1], C[1]), null], ans: z(S[1], C[1]), ng: [z(S[0], C[0]), z(S[1], C[0]), z(S[2], C[1])], hint: '3つずつ くぎって 見てみよう', why: '「まる・さんかく・さんかく」の くりかえし！' },
      { t: 'hyou', q: '？に 入るのは どれ？', items: KEI, hole: 8, ng: [z(S[2], C[1]), z(S[1], C[2]), z(S[0], C[2])], hint: 'よこは かたち、たては いろを 見てみよう', why: 'よこは おなじ かたち、たては おなじ いろ！' },
      { t: 'robo', q: 'ロボが めいれいどおりに うごくと、どこに つく？', size: 4, start: [0, 0], cmds: ['→', '→', '↑', '→', '↑'], show: '→ → ↑ → ↑', marks: { 'あ': [2, 2], 'い': [3, 2], 'う': [3, 1], 'え': [2, 3] }, hint: 'ゆびで 1マスずつ すすんでみよう', why: '右に 3、上に 2 すすんだね！' },
      { t: 'kazu', q: '？に 入る かずは？', items: [1, 2, 4, 7, 11, null], ans: 16, ng: [13, 14, 15], hint: 'いくつ ふえたかな？ ＋1、＋2、＋3 …', why: 'ふえる かずが 1ずつ 大きくなる！ 11＋5＝16' }
    ],
    2: [
      { t: 'narabi', q: '？に 入るのは どれ？', items: [0, 90, 180, 270, 0, null].map(function (r) { return r === null ? null : z('ya', C[1], 1, r); }), ans: z('ya', C[1], 1, 90), ng: [z('ya', C[1], 1, 0), z('ya', C[1], 1, 180), z('ya', C[1], 1, 270)], hint: 'やじるしが くるくる まわっているよ', why: 'とけいまわりに まわっている！' },
      { t: 'hyou', q: '？に 入るのは どれ？', items: KAZU, hole: 7, ng: [z('hoshi', C[2], 3), z('hoshi', C[1], 2), z('hoshi', C[2], 1)], hint: 'よこは いろ、たては かずを 見てみよう', why: 'よこは おなじ いろ、たては おなじ かず！' },
      { t: 'tenbin', q: 'つりあうのは みかん なんこ？', rows: [['🍎', '🍊🍊'], ['🍎🍎🍊', '？']], w: { '🍎': 2, '🍊': 1 }, unit: '🍊', ans: 5, ng: [3, 4, 6], hint: 'りんご 1こを みかん 2こに かえてみよう', why: 'りんご 2こは みかん 4こ。あと 1こで 5こ！' },
      { t: 'kazu', q: '？に 入る かずは？', items: [1, 2, 3, 5, 8, null], ans: 13, ng: [10, 11, 12], hint: 'となりどうしを たしてみよう', why: 'まえの 2つを たす！ 5＋8＝13' }
    ],
    3: [
      { t: 'hyou', q: '？に 入るのは どれ？', items: LATIN, hole: 8, ng: [z(S[0], C[0]), z(S[1], C[1]), z(S[2], C[0])], hint: 'どの れつにも 3つの かたちと 3つの いろが 1つずつ', why: 'かたちも いろも、1れつに 1つずつ！' },
      { t: 'tenbin', q: 'つりあうのは いちご なんこ？', rows: [['🍈', '🍎🍎'], ['🍎', '🍓🍓🍓'], ['🍈', '？']], w: { '🍈': 6, '🍎': 3, '🍓': 1 }, unit: '🍓', ans: 6, ng: [3, 5, 9], hint: 'メロンを りんごに、りんごを いちごに かえてみよう', why: 'りんご 2こぶん だから 3＋3＝6こ！' },
      { t: 'robo', q: 'くりかえしの めいれいだ！ ロボは どこに つく？', size: 5, start: [0, 0], cmds: ['→', '↑', '→', '↑', '→', '↑', '→'], show: '（→ ↑）を 3かい、さいごに →', marks: { 'あ': [3, 3], 'い': [4, 3], 'う': [3, 4], 'え': [4, 4] }, hint: '「→ ↑」で ななめに 1つ すすむよ', why: 'ななめに 3つ、さいごに 右へ 1つ！' },
      { t: 'kazu', q: '？に 入る かずは？', items: [3, 6, 5, 10, 9, 18, null], ans: 17, ng: [16, 19, 36], hint: '3→6 と 6→5 で、ちがうことが おきているよ', why: '「2ばい」と「1 へる」の くりかえし！' }
    ]
  };
  function answerOf(p) {
    if (p.t === 'hyou') return p.items[p.hole];
    if (p.t === 'robo') { var e = robo(p.start, p.cmds); return Object.keys(p.marks).filter(function (k) { return p.marks[k][0] === e[0] && p.marks[k][1] === e[1]; })[0]; }
    return p.ans;
  }
  function choicesOf(p) { return p.t === 'robo' ? Object.keys(p.marks) : p.t === 'kazu' || p.t === 'tenbin' ? [p.ans].concat(p.ng).sort(function (a, b) { return a - b; }) : shuffle([answerOf(p)].concat(p.ng)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ---------- 書き順の はんてい（点は 109×109 の めもり） ---------- */
  function d2(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function resample(p, n) {
    var L = [0], i; for (i = 1; i < p.length; i++) L.push(L[i - 1] + d2(p[i - 1], p[i]));
    var T = L[L.length - 1], o = [], j = 1; if (!T) { for (i = 0; i < n; i++) o.push(p[0]); return o; }
    for (i = 0; i < n; i++) { var t = T * i / (n - 1); while (j < p.length - 1 && L[j] < t) j++; var s = L[j] - L[j - 1] || 1, u = (t - L[j - 1]) / s; o.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]); }
    return o;
  }
  function mean(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += d2(a[i], b[i]); return s / a.length; }
  // targets＝のこりの線（0番が いま書く線。24点ずつ）。もどり値：ok / gyaku / jun / zure
  function judge(user, targets, loose) {
    var k = loose || 1, u = resample(user, 24), t = targets[0], D = mean(u, t), rev = t.slice().reverse(), i, best = 1e9;
    for (i = 1; i < targets.length; i++) best = Math.min(best, mean(u, targets[i]), mean(u, targets[i].slice().reverse()));
    if (best < D * 0.6 && D > 8) return 'jun';
    if (mean(u, rev) < D * 0.75 && d2(t[0], t[23]) > 10) return 'gyaku';
    return D < 14 * k && d2(u[0], t[0]) < 24 * k && d2(u[23], t[23]) < 28 * k ? 'ok' : 'zure';
  }
  g.Mondai = { shuffle: shuffle, kuku: kuku, kukuSet: kukuSet, DAN: DAN, HIRAMEKI: HIRAMEKI, answerOf: answerOf, choicesOf: choicesOf, same: same, robo: robo, judge: judge, resample: resample, KANJI_DAY: { 1: ['国', '午', '近'], 2: ['時', '科', '後'], 3: ['昼', '教', '通'] } };
})(typeof window !== 'undefined' ? window : globalThis);
