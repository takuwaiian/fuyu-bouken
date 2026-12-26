/* えいごの ことば（小学2年生むけ）。[単語, よみ, いみ, 絵] 絵が # のときは色、数字のときは その数の星 */
(function (g) {
  'use strict';
  g.EIGO = {
    1: { name: 'どうぶつと いろ', abc: 'ABCDEFGHI', w: [['dog', 'ドッグ', 'いぬ', '🐶'], ['cat', 'キャット', 'ねこ', '🐱'], ['bird', 'バード', 'とり', '🐦'], ['fish', 'フィッシュ', 'さかな', '🐟'], ['rabbit', 'ラビット', 'うさぎ', '🐰'], ['bear', 'ベア', 'くま', '🐻'], ['red', 'レッド', 'あか', '#E5483B'], ['blue', 'ブルー', 'あお', '#2F7BE0'], ['green', 'グリーン', 'みどり', '#2FA35A'], ['yellow', 'イエロー', 'きいろ', '#F7CF2E']] },
    2: { name: 'たべものと かず', abc: 'JKLMNOPQR', w: [['apple', 'アップル', 'りんご', '🍎'], ['banana', 'バナナ', 'バナナ', '🍌'], ['egg', 'エッグ', 'たまご', '🥚'], ['milk', 'ミルク', 'ぎゅうにゅう', '🥛'], ['bread', 'ブレッド', 'パン', '🍞'], ['strawberry', 'ストロベリー', 'いちご', '🍓'], ['one', 'ワン', '1', 1], ['two', 'トゥー', '2', 2], ['three', 'スリー', '3', 3], ['five', 'ファイブ', '5', 5], ['seven', 'セブン', '7', 7], ['ten', 'テン', '10', 10]] },
    3: { name: 'しぜんと うごき', abc: 'STUVWXYZ', w: [['sun', 'サン', 'たいよう', '☀️'], ['moon', 'ムーン', 'つき', '🌙'], ['star', 'スター', 'ほし', '⭐'], ['snow', 'スノウ', 'ゆき', '❄️'], ['tree', 'トゥリー', 'き', '🌳'], ['car', 'カー', 'くるま', '🚗'], ['train', 'トゥレイン', 'でんしゃ', '🚃'], ['run', 'ラン', 'はしる', '🏃'], ['swim', 'スウィム', 'およぐ', '🏊'], ['sleep', 'スリープ', 'ねる', '😴']] }
  };
  /* たいいく。紙の「がんばりカレンダー」と おなじ メニューと かず（Lv.1〜3）。
     sets＝レベルごとの セットわけ（合計＝紙の かず）、beat＝1回の ミリ秒、tap＝1回ごとに ボタン、txt＝かぞえない うんどう、omake＝紙に ない おまけ */
  function rp(n, k) { var a = []; while (k--) a.push(n); return a; }
  g.UNDOU = [
    { id: 'kaeru', name: 'カエルジャンプ', ic: '🐸', tan: '回', beat: 1500, sets: [rp(20, 3), [20, 20, 15, 15], rp(20, 4)], safe: 'ひざを まげて、ふんわり ちゃくちしよう' },
    { id: 'kaidan', name: '階だん 上り下り', ic: '🪜', tan: 'おうふく', tap: true, sets: [rp(2, 3), rp(2, 4), rp(2, 5)], safe: '手すりの そばで。はしらない。下りは ゆっくり 1だんずつ' },
    { id: 'sakadachi', name: 'さか立ち', ic: '🤸', tan: 'おうふく', tap: true, sets: [rp(1, 3), rp(1, 4), rp(1, 5)], safe: 'おうちの人に 見てもらおう。まわりに ものが ない ところで' },
    { id: 'board', name: 'バランスボード', ic: '🛹', tan: 'びょう', beat: 1000, sets: [rp(60, 4), rp(60, 5), rp(60, 6)], safe: 'すべらない ゆかで。おうちの人の そばで やろう' },
    { id: 'youtube', name: 'YouTubeの うんどう', ic: '📺', txt: ['7分 うごく', '8分 うごく', '10分 うごく'], safe: '見る どうがは おうちの人と えらぼう。まわりを ひろく あけてね' },
    { id: 'kouen', name: '公園で うんどう', ic: '🌳', txt: ['20分', '30分', '40分'], safe: 'おうちの人と いっしょに 行こう。車に 気をつけて' },
    { id: 'jitensha', name: '自てん車で 公園', ic: '🚲', txt: ['行きは 自てん車', '行きも 帰りも 自てん車', '行きも 帰りも 自てん車＋公園で 10分'], safe: 'おうちの人と いっしょに。ヘルメットを かぶる。とびださない' },
    { id: 'nawa', name: 'なわとび', ic: '🪢', omake: 1, tan: '回', beat: 800, sets: [rp(20, 3), [20, 20, 15, 15], rp(20, 4)], safe: 'まわりに 人や ものが ないか 見てから はじめよう' },
    { id: 'ball', name: 'ボールなげ', ic: '⚾', omake: 1, tan: '回', beat: 2200, sets: [rp(10, 3), rp(10, 4), rp(10, 5)], safe: '人や まどの ない ほうへ なげよう' },
    { id: 'nobi', name: 'ストレッチ', ic: '🙆', omake: 1, tan: 'びょう', beat: 1000, sets: [rp(20, 3), rp(20, 4), rp(20, 5)], safe: 'いたくなる 手まえで とめよう。いきは とめないでね' }
  ];
  /* その レベルで やる かず（紙と おなじ いいかた） */
  g.uText = function (u, lv) { if (u.txt) return u.txt[lv - 1]; var n = u.sets[lv - 1].reduce(function (a, b) { return a + b; }, 0); return u.id === 'board' ? n / 60 + '分' : n + u.tan; };
  g.TETSUDAI = [
    { id: 'souji', name: 'そうじ', ic: '🧹', coin: 10, ex: 'つくえを ふく、ゆかを はく など' },
    { id: 'sentaku', name: 'せんたく', ic: '🧺', coin: 10, ex: 'たたむ、しまう、ほすのを 手つだう など' },
    { id: 'kutsu', name: 'くつならべ', ic: '👟', coin: 5, ex: 'げんかんの くつを そろえる' }
  ];
  /* ガチャの 中み（1つずつ。おなじものは 出ない） */
  g.GACHA = [['muff', 'midori', 'みどりの マフラー'], ['muff', 'sora', 'そらいろ マフラー'], ['muff', 'momo', 'ももいろ マフラー'], ['muff', 'niji', 'にじいろ マフラー'], ['fx', 'hanabira', '花びらの わざ'], ['fx', 'onpu', 'おんぷの わざ'], ['fx', 'kessho', '雪の けっしょうの わざ'], ['boushi', 'nekomimi', 'ねこみみ'], ['boushi', 'kanmuri', '花かんむり'], ['boushi', 'mahoubou', 'まほうの ぼうし'], ['ken', 'happa', 'はっぱの けん'], ['ken', 'hoshi', 'ほしの けん'], ['pet', 'penguin', 'なかま ペンギン'], ['pet', 'yukidaruma', 'なかま 雪だるま'], ['pet', 'kitsune', 'なかま きつね'], ['pet', 'kinslime', 'なかま 金スライム']];
  /* 1回ぶん 6もん：きく3・よむ2・大文字小文字1（きく と よむ を まぜて ならべる） */
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  g.eigoSet = function (n, miss) {
    var E = g.EIGO[n], ws = shuf(E.w), m = miss || {}, first = []; [1, 2, 3].forEach(function (d) { if (d <= n) g.EIGO[d].w.forEach(function (w) { if (m[w[0]] > 0) first.push([w, g.EIGO[d].w]); }); });
    var pick = shuf(first).slice(0, 2), seen = {}; pick.forEach(function (p) { seen[p[0][0]] = 1; }); ws.forEach(function (w) { if (pick.length < 5 && !seen[w[0]]) { pick.push([w, E.w]); seen[w[0]] = 1; } }); pick = shuf(pick);
    function kind(w) { return typeof w[3] === 'number' ? 'n' : w[3][0] === '#' ? 'c' : 'e'; }
    function q(p, t) { var w = p[0], o = shuf(p[1].filter(function (x) { return x[0] !== w[0]; })); o.sort(function (a, b) { return (kind(b) === kind(w)) - (kind(a) === kind(w)); }); return { t: t, key: w[0], w: w, cs: shuf([w].concat(o.slice(0, 3))) }; }
    var big = E.abc[Math.floor(Math.random() * E.abc.length)], a = big.toLowerCase(), near = { b: 'dpq', d: 'bpq', p: 'bqd', q: 'pgd', g: 'qaj', i: 'ljt', l: 'itj', j: 'igy', m: 'nwu', n: 'mhu', u: 'nvw', v: 'uwy', w: 'vmu' }[a] || shuf('abcdefghijklmnopqrstuvwxyz'.replace(a, '').split('')).slice(0, 3).join('');
    return [q(pick[0], 'kiku'), q(pick[1], 'yomu'), q(pick[2], 'kiku'), q(pick[3], 'kiku'), q(pick[4], 'yomu'), { t: 'abc', key: big, big: big, ans: a, cs: shuf([a].concat(near.split(''))) }];
  };
})(typeof window !== 'undefined' ? window : globalThis);
