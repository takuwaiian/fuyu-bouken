/* がんばりカレンダー（紙の40日版と 同じ ステージ・メニュー）。
   マスは「日づけ」でなく「やった日」で すすむ。お休みした日は 空白に ならない。 */
(function (g) {
  'use strict';
  var ST = [['木', '🪵', '#8A5A2B', '#F3E7D6', 1], ['石', '🪨', '#6B7280', '#E9EBEF', 1], ['鉄', '⛓️', '#4B5563', '#E3E8EE', 2], ['ダイヤ', '💎', '#0E8C98', '#D9F3F5', 2], ['ほのお', '🔥', '#6B3FA0', '#EBE1F7', 3], ['ラスボス', '🐉', '#C2331F', '#FBE1DC', 3]];
  var BEN = [
    ['dokusho', '読書', '📖', ['1さつ＋おもしろかった ところを 1つ 話す', '1さつ＋ひとこと感想を 1行', '1さつ＋感想を 2行']],
    ['drill', 'ドリル', '✏️', ['1ページ＋まちがい直し', '2ページ', '2ページ＋まちがい直し']],
    ['ondoku', '音読', '🗣️', ['5分 声に出して 読む', '7分 読む', '10分 読む']],
    ['kukukami', '九九を 言う', '✖️', ['1だんを 見ないで 言う', '1だん＋ばらばら10もん', 'ばらばら20もん']],
    ['kaki', 'かん字を 書く', '🔤', ['3こを 3回ずつ', '5こを 2回ずつ', '5こ＋短い文を 1つ']]
  ];
  var ALL = 40;
  function boss(i) { return i % 7 === 6; }
  /* days={日づけ:{b:[勉],u:[運]}}、base＝紙で すすんだ 日数。2つめからは ボスの日の3つめ→前の △ の 補習に つかう */
  function cells(days, base) {
    var a = [], i;
    for (i = 0; i < base; i++) a.push({ kami: true, b: 1, u: 1, x: 1 });
    Object.keys(days).sort().forEach(function (d) {
      var t = days[d], nb = (t.b || []).length, nu = (t.u || []).length; if (!nb && !nu) return;
      var c = null;
      if (a.length < ALL) { c = { d: d, b: nb ? 1 : 0, u: nu ? 1 : 0, x: boss(a.length) ? 0 : 1 }; a.push(c); if (nb) nb--; if (nu) nu--; if (!c.x && nb + nu) { c.x = 1; if (nb) nb--; else nu--; } }
      a.forEach(function (e) { if (e === c) return; if (!e.b && nb) { e.b = 1; nb--; } if (!e.u && nu) { e.u = 1; nu--; } if (!e.x && nb + nu) { e.x = 1; if (nb) nb--; else nu--; } });
    });
    a.forEach(function (e) { e.ok = !!(e.b && e.u && e.x); });
    return a;
  }
  function size(s) { return s === 5 ? 5 : 7; }
  function cleared(cs, s) { var p = cs.slice(s * 7, s * 7 + size(s)); return p.length === size(s) && p.every(function (e) { return e.ok; }); }
  g.Gan = { ST: ST, BEN: BEN, ALL: ALL, boss: boss, cells: cells, size: size, cleared: cleared };
})(typeof window !== 'undefined' ? window : globalThis);
