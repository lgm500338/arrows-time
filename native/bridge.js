// 구글 플레이 앱(Capacitor) 전용 연결. 웹에서는 아무것도 안 해요.
// - 뒤로가기 버튼: 열린 창을 닫고, 게임 중이면 처음 화면으로, 처음 화면이면 앱 종료
// - 앱을 내리면 소리를 멈추고, 다시 열면 이어서
// 광고 없음 (나중에 애드몹을 넣을 때 여기에 추가해요)
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins;

  // 소리: 만들어진 AudioContext를 기억해 두었다가 앱이 뒤로 가면 멈춰요.
  var ctxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var O = window[k];
    if (!O) return;
    var W = function () { var c = new (Function.prototype.bind.apply(O, [null].concat([].slice.call(arguments))))(); ctxs.push(c); return c; };
    W.prototype = O.prototype;
    window[k] = W;
  });

  if (!P.App) return;
  P.App.addListener('pause', function () { ctxs.forEach(function (c) { try { c.suspend(); } catch (e) {} }); });
  P.App.addListener('resume', function () { ctxs.forEach(function (c) { try { c.resume(); } catch (e) {} }); });

  function shown(id) { var e = document.getElementById(id); return e && !e.hidden; }
  function click(id) { var e = document.getElementById(id); if (e) e.click(); }
  P.App.addListener('backButton', function (ev) {
    if (shown('langPop')) { document.getElementById('langPop').hidden = true; return; }
    if (shown('themePop')) { document.getElementById('themePop').hidden = true; return; }
    if (shown('goModal')) { click('goClose'); return; }
    if (shown('buyModal')) { click('buyNo'); return; }
    if (shown('firstModal')) { click('firstNew'); return; }
    if (shown('game')) { click('homeBtn'); return; }
    P.App.exitApp();
  });
})();
