/* 音の土台（iPhone・iPad対策）と 英語の声。2つのゲームで同じファイルを使う。音のファイルは使わない（無音もこの中で作る） */
(function () {
  'use strict';
  var SY = window.speechSynthesis, UT = window.SpeechSynthesisUtterance, el = null, playing = false, want = function () { return true; };
  var freed = false, tries = 0, utt = null, real = false, tG = 0, tW = 0, last = 'まだ', off = null;

  /* ---------- 消音スイッチの対策：無音を「再生中」にして、音楽アプリと同じ扱いにする ---------- */
  function wav() { // 0.5秒の無音
    var k = 22050, n = k / 2, b = new Uint8Array(44 + n * 2), d = new DataView(b.buffer), s = '', i;
    function w(p, t) { for (var j = 0; j < t.length; j++) b[p + j] = t.charCodeAt(j); }
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, k, true); d.setUint32(28, k * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return 'data:audio/wav;base64,' + btoa(s);
  }
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
  function session(t) { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} }
  function rest() { playing = false; if (el) try { el.pause(); } catch (e) {} }
  function wake() {
    if (!want()) { rest(); session('auto'); return; }
    session('playback'); if (!IOS && !Koe.force) return;
    if (!el) { el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.setAttribute('x-webkit-airplay', 'deny'); el.loop = true; el.preload = 'auto'; el.src = wav(); el.addEventListener('playing', function () { playing = true; }); el.addEventListener('pause', function () { playing = false; }); }
    if (!playing) try { var p = el.play(); if (p && p.catch) p.catch(function () { playing = false; }); } catch (e) {}
  }

  /* ---------- 英語の声 ---------- */
  function voice() { try { var v = SY.getVoices().filter(function (x) { return /^en[-_]US/i.test(x.lang); }); return v.filter(function (x) { return /Samantha/i.test(x.name); })[0] || v.filter(function (x) { return /Ava|Allison|Google US/i.test(x.name); })[0] || null; } catch (e) { return null; } }
  if (SY) try { SY.getVoices(); if (SY.addEventListener) SY.addEventListener('voiceschanged', function () { SY.getVoices(); }); } catch (e) {}
  // iPhoneは、タップの中で1度 声を使わないと、あとで自動では鳴らない
  function free() { if (freed || !SY || !UT || !want() || tries > 3 || SY.speaking || SY.pending) return; tries++; try { var u = utt = new UT(' '); u.volume = 0; u.lang = 'en-US'; u.onstart = u.onend = function () { freed = true; }; SY.speak(u); } catch (e) {} }
  function fin() { if (off) { var f = off; off = null; f(); } }
  function hush() { clearTimeout(tG); clearTimeout(tW); fin(); var r = real; real = false; if (r) { utt = null; try { if (SY.speaking || SY.pending) SY.cancel(); } catch (e) {} } }
  // o = {rate, on:はじまる前, off:おわった, ok:声が出はじめた, ng:出なかった}
  function say(w, o, again) {
    o = o || {}; if (!SY || !UT) { last = 'この画面では使えない'; if (o.ng) o.ng(); return; }
    var busy = real && (SY.speaking || SY.pending); hush();
    function go() {
      var u = utt = new UT(w), v = again ? null : voice(), began = false; real = true; last = '準備中';
      function bad(why) { if (utt !== u) return; utt = null; clearTimeout(tW); try { SY.cancel(); } catch (e) {} real = false; fin(); last = why; if (!again) tG = setTimeout(function () { say(w, o, true); }, 250); else if (o.ng) o.ng(); }
      u.lang = 'en-US'; if (v) u.voice = v; u.rate = o.rate || 0.85; u.volume = 1;
      u.onstart = function () { if (utt !== u) return; began = freed = true; clearTimeout(tW); last = '出た'; if (o.ok) o.ok(); };
      u.onend = function () { if (utt !== u) return; clearTimeout(tW); real = false; fin(); if (!began) { last = '出た'; if (o.ok) o.ok(); } };
      u.onerror = function (e) { if (utt === u && !began) bad('エラー：' + (e && e.error || '不明')); else if (utt === u) { real = false; fin(); } };
      if (o.on) o.on(); off = o.off || null;
      try { SY.speak(u); if (SY.paused) SY.resume(); } catch (e) { return bad('エラー'); }
      tW = setTimeout(function () { if (!began) bad('返事がない'); }, 3200); // 声の読みこみが おそい機種も待つ
    }
    if (busy) tG = setTimeout(go, 160); else go(); // 消した直後の声はiPhoneで消えるので、少し待つ
  }

  function can() { if (!SY || !UT) return false; try { var v = SY.getVoices(); return !v.length || v.some(function (x) { return /^en/i.test(x.lang); }); } catch (e) { return true; } }

  /* ---------- 音をためす（どちらが出ないかを、画面で確かめられるようにする） ---------- */
  // t = {btn:ボタンのclass, tone:効果音を鳴らす, ac:効果音の状態を返す, on, off}
  function test(box, t) {
    box.innerHTML = '<button class="' + t.btn + '" data-k="1">🔔 効果音をためす</button> <button class="' + t.btn + '" data-k="2">🗣️ 英語の声をためす</button><p class="koe-r" aria-live="polite"></p>'
      + '<p class="koe-h">鳴らないとき：<br>① 本体の横のボタンで、音量を上げる<br>② イヤホンやスピーカー（Bluetooth）の接続を切る<br>③ 画面を1度閉じて、開き直す' + (Koe.app ? '<br>④ 今はアプリの中の画面です。ブラウザ（Safariなど）で開く。記録は、開いた場所ごとに別になります' : '') + '</p>';
    var r = box.querySelector('.koe-r');
    box.querySelector('[data-k="1"]').onclick = function () { t.tone(); setTimeout(function () { r.textContent = t.ac() === 'running' ? '効果音を鳴らしました。聞こえましたか？' : '効果音の準備ができませんでした（' + t.ac() + '）。もう1度押してください。'; }, 400); };
    box.querySelector('[data-k="2"]').onclick = function () { r.textContent = '英語の声を準備しています…'; say('Hello! Nice to meet you.', { on: t.on, off: t.off, ok: function () { r.textContent = '英語の声を鳴らしました。聞こえましたか？'; }, ng: function () { r.textContent = '英語の声が出ませんでした（' + last + '）。この画面を写真にとって送ってください。'; } }); };
  }

  ['touchend', 'click'].forEach(function (e) { document.addEventListener(e, function () { wake(); if (e === 'click') free(); }, true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { rest(); hush(); } else if (el) wake(); });
  var Koe = window.Koe = {
    force: false, use: function (f) { want = f; }, wake: wake, say: say, hush: hush, can: can, test: test,
    app: /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(navigator.userAgent), // アプリの中の画面で開いている
    state: function () { return { mu: playing, se: navigator.audioSession ? navigator.audioSession.type : '-', koe: last, freed: freed }; }
  };
})();
