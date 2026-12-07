/* ONDURU — 백서(WhitePaper) 왼쪽 목록 · 2026-12-07
 * 목록이 길어(권 다섯 · 장 스물) PC에서는 목록 칸 안에서 위아래로 넘긴다. 지금 읽는 칸(site.js가 짚는 aria-current)이
 * 목록 칸 밖에 있으면 목록 칸만 밀어 보이게 한다 — 페이지는 건드리지 않는다. 꺼져도 목록은 그대로 다 든다. */
(function () {
  'use strict';
  var nav = document.querySelector('.wp-index');
  if (!nav || !window.MutationObserver) return;
  var show = function (a) {
    if (nav.scrollHeight <= nav.clientHeight + 2) return;            /* 넘칠 때만(휴대폰 띠는 site.js가 옆으로 민다) */
    var r = a.getBoundingClientRect(), b = nav.getBoundingClientRect();
    if (r.top < b.top + 8) nav.scrollTop -= (b.top + 8 - r.top);
    else if (r.bottom > b.bottom - 8) nav.scrollTop += (r.bottom - b.bottom + 8);
  };
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var a = list[i].target;
      if (a.getAttribute('aria-current')) { show(a); return; }
    }
  }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  /* 주소의 자리(#…)로 열었을 때: site.js가 이 파일보다 먼저 짚어 두므로, 처음과 다 그린 뒤에 한 번 더 */
  var first = function () { var c = nav.querySelector('a[aria-current]'); if (c) show(c); };
  first(); window.addEventListener('load', first);
})();
