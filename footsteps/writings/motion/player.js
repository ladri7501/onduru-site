/* 모션 시험판 영상의 재생기 — 첫 화면의 작품 · 발자취 메인 · 새 글이 함께 쓴다.
 *  · 음성은 쪽의 언어로 시작하고, 한국어 · English · Español 단추로 바꾼다. 바꿔도 보던 자리에서 이어진다.
 *  · 자막은 처음에 보이지 않는다. 「자막」을 누르면 그때 고른 언어의 자막이 나온다.
 *  · 누르기 전에는 표지 그림만 받는다. 누르면 그 언어의 영상 하나를 앞에서부터 받으면서 튼다. 휴대폰에서는 작은 판을 받는다.
 *  · 스크립트가 꺼져 있으면 브라우저의 재생기가 그대로 보인다. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, ALL = ['ko', 'en', 'es'];
  var DIR = ((D.currentScript || {}).src || '').replace(/[^\/]*$/, '') || '/footsteps/writings/motion/';  // 이 파일과 같은 자리의 영상을 쓴다
  var NAME = {ko: '한국어', en: 'English', es: 'Español'};
  var SAY = {
    ko: {bar: '영상 조작', play: '재생', pause: '일시정지', seek: '재생 위치', voice: '음성', ai: 'AI 합성 음성', cc: '자막', mute: '소리 끄기', sound: '소리 켜기', full: '전체 화면', small: '전체 화면 닫기', fail: '영상을 불러오지 못했습니다. 다시 눌러 주세요.'},
    en: {bar: 'Video controls', play: 'Play', pause: 'Pause', seek: 'Position', voice: 'Voice', ai: 'AI-generated voice', cc: 'Subtitles', mute: 'Mute', sound: 'Unmute', full: 'Full screen', small: 'Exit full screen', fail: 'The video didn’t load. Please press play again.'},
    es: {bar: 'Controles del vídeo', play: 'Reproducir', pause: 'Pausar', seek: 'Posición', voice: 'Voz', ai: 'voz generada por IA', cc: 'Subtítulos', mute: 'Quitar el sonido', sound: 'Activar el sonido', full: 'Pantalla completa', small: 'Salir de pantalla completa', fail: 'El vídeo no se ha cargado. Vuelve a pulsar reproducir.'}
  };
  var ICON = {
    play: 'M7 4.5v11l9-5.5z', pause: 'M7 4.5v11M13 4.5v11',
    sound: 'M3 7.8v4.4h3l4 3.3V4.5l-4 3.3zM13 7.4a3.7 3.7 0 0 1 0 5.2M15.2 5.2a6.8 6.8 0 0 1 0 9.6', mute: 'M3 7.8v4.4h3l4 3.3V4.5l-4 3.3zM13.2 7.8l4.4 4.4M17.6 7.8l-4.4 4.4',
    full: 'M3.5 7.5v-4h4M16.5 7.5v-4h-4M3.5 12.5v4h4M16.5 12.5v4h-4', small: 'M7.5 3.5v4h-4M12.5 3.5v4h4M7.5 16.5v-4h-4M12.5 16.5v-4h4'
  };
  function el(tag, cls, up) { var e = D.createElement(tag); if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; if (up) up.appendChild(e); return e; }
  function draw(b, name) { b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="' + ICON[name] + '"/></svg>'; }
  function clock(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function here() { var l = (R.lang || 'ko').slice(0, 2); return ALL.indexOf(l) < 0 ? 'ko' : l; }
  function once(v, type, fn) { v.addEventListener(type, function f() { v.removeEventListener(type, f); fn(); }); }
  function listening() { return R.classList.contains('wpl-open') && D.querySelector('.wpl-play path[d^="M5.5 4.5h3v11"]'); }

  function mount(box) {
    var v = box.querySelector('video'), frame = box.querySelector('.mp-box'), total = +box.getAttribute('data-seconds') || 0, whole = Math.ceil(total);
    var small = matchMedia('(max-width:700px),(max-height:480px)').matches, lang = here(), cc = false, at = 0, job = 0, set = false, own = false, drag = false;
    var file = function (l) { return DIR + 'motion_' + l + (small ? '_s' : '') + '.mp4'; };
    v.removeAttribute('controls');
    v.preload = 'none';
    var still = el('canvas', 'mp-hold', frame), big = el('button', 'mp-big', frame), note = el('p', 'mp-note', frame), bar = el('div', 'mp-bar', box);
    still.hidden = true; note.hidden = true; note.setAttribute('role', 'status'); bar.setAttribute('role', 'group');
    var play = el('button', 'mp-b mp-play', bar), seek = el('input', 'mp-seek', bar), time = el('span', 'mp-time', bar), voices = el('span', 'mp-voices', bar), more = el('span', 'mp-more', bar);
    var cap = el('button', 'mp-b mp-cc', more), mute = el('button', 'mp-b mp-ico', more), full = el('button', 'mp-b mp-ico', more);
    seek.type = 'range'; seek.min = 0; seek.max = whole; seek.step = 1; seek.value = 0;
    voices.setAttribute('role', 'group');
    var pick = ALL.map(function (l) { var b = el('button', 'mp-b mp-v1', voices); b.lang = l; b.textContent = NAME[l]; if (l !== 'ko') el('small', 'mp-ai', b).textContent = 'AI';  /* 합성 음성임을 밝힌다(음성 모델의 사용권 (e)항) */ b.addEventListener('click', function () { speak(l); }); return b; });
    draw(big, 'play');

    function words() {
      var w = SAY[here()], on = !v.paused && !v.ended, wide = shown();
      bar.setAttribute('aria-label', w.bar); voices.setAttribute('aria-label', w.voice); seek.setAttribute('aria-label', w.seek);
      draw(play, on ? 'pause' : 'play'); play.setAttribute('aria-label', on ? w.pause : w.play); play.title = on ? w.pause : w.play;
      big.setAttribute('aria-label', w.play); big.hidden = on || (at > 0.5 && !v.ended);
      cap.textContent = w.cc; cap.setAttribute('aria-pressed', String(cc));
      draw(mute, v.muted ? 'mute' : 'sound'); mute.setAttribute('aria-label', v.muted ? w.sound : w.mute); mute.title = v.muted ? w.sound : w.mute;
      draw(full, wide ? 'small' : 'full'); full.setAttribute('aria-label', wide ? w.small : w.full); full.title = wide ? w.small : w.full;
      pick.forEach(function (b) { b.setAttribute('aria-pressed', String(b.lang === lang)); if (b.lang !== 'ko') { b.setAttribute('aria-label', NAME[b.lang] + ' · ' + w.ai); b.title = NAME[b.lang] + ' · ' + w.ai; b.querySelector('.mp-ai').textContent = here() === 'es' ? 'IA' : 'AI'; } });
      note.textContent = w.fail;
    }
    function tick() {
      if (!drag) seek.value = v.ended ? whole : Math.floor(at);
      var now = drag ? +seek.value : v.ended ? whole : at, s = whole ? 100 * now / whole : 0;
      seek.style.setProperty('--at', s.toFixed(2) + '%');
      time.textContent = clock(now) + ' / ' + clock(whole);
      seek.setAttribute('aria-valuetext', clock(now) + ' / ' + clock(whole));
    }
    /* 자막: 켰을 때만, 고른 언어 하나만 */
    function captions() { for (var t = v.textTracks, i = 0; i < t.length; i++) { var m = cc && t[i].language === lang ? 'showing' : 'disabled'; if (t[i].mode !== m) t[i].mode = m; } }
    function load(then) {
      var my = ++job;
      set = true; note.hidden = true; v.src = file(lang); v.preload = 'auto'; v.load(); captions();
      once(v, 'loadedmetadata', function () {
        if (my !== job) return;
        captions();
        if (at > 0.2) { once(v, 'seeked', function () { if (my === job) { still.hidden = true; words(); } }); v.currentTime = at; } else still.hidden = true;
      });
      if (then) go();
    }
    function go() { var p = v.play(); if (p && p.catch) p.catch(function () { words(); }); }
    /* 음성을 바꾼다. 새 소리가 준비될 때까지 보던 장면을 그대로 둔다 */
    function speak(l) {
      if (l === lang) return;
      var on = !v.paused && !v.ended;
      lang = l;
      if (set) {
        if (v.readyState > 1) try { still.width = v.videoWidth; still.height = v.videoHeight; still.getContext('2d').drawImage(v, 0, 0, still.width, still.height); if (at > 0.2) still.hidden = false; } catch (e) { still.hidden = true; }
        load(on);
      }
      captions(); words();
    }
    function toggle() {
      if (!set || v.error) return load(true);
      if (v.paused || v.ended) go(); else v.pause();
    }
    function shown() { var f = D.fullscreenElement || D.webkitFullscreenElement; return f === box; }
    function wide() {
      if (shown()) return (D.exitFullscreen || D.webkitExitFullscreen).call(D);
      if (box.requestFullscreen) { var p = box.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
      else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) { if (set && v.readyState > 0) v.webkitEnterFullscreen(); else { once(v, 'loadedmetadata', function () { try { v.webkitEnterFullscreen(); } catch (e) {} }); toggle(); } }
    }
    play.addEventListener('click', toggle);
    [big, v].forEach(function (x) { x.addEventListener('click', function () { toggle(); play.focus({preventScroll: true}); }); });   // 이어서 Space 를 누르면 쪽이 내려가지 않고 멈춘다
    seek.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); toggle(); } });
    cap.addEventListener('click', function () { cc = !cc; captions(); words(); });
    mute.addEventListener('click', function () { v.muted = !v.muted; }); v.addEventListener('volumechange', words);
    full.addEventListener('click', wide); ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { D.addEventListener(n, words); });
    /* 끌다가 제자리에 놓으면 change 가 오지 않고, 막대 위에서 화면을 밀면 pointercancel 이 온다. 둘 다 영상의 자리로 돌린다 */
    var drop = function () { if (drag) { drag = false; tick(); } };
    addEventListener('pointercancel', drop, true); addEventListener('pointerup', function () { setTimeout(drop, 80); }, true);
    seek.addEventListener('input', function () { drag = true; tick(); });
    seek.addEventListener('change', function () { drag = false; at = Math.min(+seek.value, total - .5); if (set) v.currentTime = at; tick(); words(); });
    v.addEventListener('timeupdate', function () { if (!v.seeking && still.hidden && v.readyState > 1) { at = v.currentTime; tick(); } });
    ['play', 'pause', 'ended'].forEach(function (n) { v.addEventListener(n, function () { tick(); words(); }); });
    ['waiting', 'playing', 'pause', 'ended', 'error', 'canplay'].forEach(function (n) { v.addEventListener(n, function () { box.classList.toggle('is-wait', n === 'waiting'); }); });
    v.addEventListener('playing', function () { still.hidden = true; });
    v.addEventListener('error', function () { if (!set) return; v.pause(); note.hidden = false; still.hidden = true; words(); });
    /* 아이폰의 전체 화면처럼 브라우저 쪽에서 자막을 바꾸면 단추도 따라간다 */
    v.textTracks.addEventListener && v.textTracks.addEventListener('change', function () { for (var t = v.textTracks, i = 0, on = false; i < t.length; i++) on = on || t[i].mode === 'showing'; if (on !== cc) { cc = on; words(); } });
    /* 「소리 내어 듣기」와 영상의 소리가 겹치지 않게 한쪽을 멈춘다 */
    v.addEventListener('play', function () { if (listening()) { own = true; D.querySelector('.wpl-play').click(); own = false; } });
    D.addEventListener('click', function (e) { if (!own && !v.paused && e.target.closest && e.target.closest('.wpl-go,.wpl-fab,.wpl-play')) v.pause(); }, true);
    addEventListener('click', function (e) { if (!own && !v.paused && listening() && !box.contains(e.target)) v.pause(); });
    D.addEventListener('onduru:lang', function () { speak(here()); words(); });
    /* 발자취 메인에서 다른 칸을 열어 재생기가 사라지면 멈춘다 */
    if (window.ResizeObserver) new ResizeObserver(function () { if (!v.paused && !box.getClientRects().length) v.pause(); }).observe(box);
    captions(); tick(); words();
    box.classList.add('is-on');
  }
  function start() { [].forEach.call(D.querySelectorAll('.mp'), mount); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
