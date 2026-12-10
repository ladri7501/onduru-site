/* ONDURU — 백서 「듣기」 · 2026-12-10
 * On 12-10 19:40 「음성으로 읽을수 있는 기능을 추가해줄래」.
 * 브라우저의 소리 읽기(Web Speech API · speechSynthesis)로 기기에 들어 있는 목소리를 쓴다 — 바깥 서버로 글을 보내지 않는다.
 * 표지 · 본문을 단락(제목 · 문단 · 항)마다 차례로 읽고, 읽는 단락을 신호색으로 짚으며 화면을 따라 내린다.
 * 표지의 단추는 처음부터, 오른쪽 아래의 작은 단추는 지금 보는 곳부터. 읽는 동안 단락을 누르면 거기서부터.
 * 멈춤은 읽던 문장의 처음으로 돌아가 다시 읽는 방식(일부 브라우저의 pause가 믿을 만하지 않아서). */
(function () {
  'use strict';
  var d = document, root = d.documentElement, main = d.querySelector('main.wp');
  if (!main) return;
  var L = (root.getAttribute('lang') || 'ko').slice(0, 2).toLowerCase();
  var TAG = { ko: 'ko-KR', en: 'en-US', es: 'es-ES' }[L] || 'ko-KR';
  var T = {
    ko: { listen: '듣기', start: '소리 내어 듣기', hint: '이 기기에 들어 있는 목소리로 처음부터 읽습니다. 읽는 동안 단락을 누르면 거기서부터 읽습니다.', fab: '지금 보는 곳부터 듣기',
          pause: '일시정지', resume: '이어 듣기', prev: '앞 단락', next: '다음 단락', rate: '읽는 빠르기', close: '듣기 닫기',
          none: '이 브라우저에서는 소리 내어 읽기를 쓸 수 없습니다.', fail: '이 기기에서 목소리를 낼 수 없습니다.', novoice: '이 기기에서 한국어 목소리를 찾지 못했습니다. 다른 목소리로 읽힐 수 있습니다.' },
    en: { listen: 'Listen', start: 'Read aloud', hint: 'Reads from the beginning with a voice on your device. While it reads, tap a paragraph to continue from there.', fab: 'Listen from here',
          pause: 'Pause', resume: 'Resume', prev: 'Previous paragraph', next: 'Next paragraph', rate: 'Reading speed', close: 'Close listening',
          none: 'This browser cannot read aloud.', fail: 'No voice could be played on this device.', novoice: 'No English voice was found on this device; another voice may be used.' },
    es: { listen: 'Escuchar', start: 'Leer en voz alta', hint: 'Lee desde el principio con una voz de tu dispositivo. Mientras lee, toca un párrafo para seguir desde ahí.', fab: 'Escuchar desde aquí',
          pause: 'Pausa', resume: 'Continuar', prev: 'Párrafo anterior', next: 'Párrafo siguiente', rate: 'Velocidad de lectura', close: 'Cerrar la lectura',
          none: 'Este navegador no puede leer en voz alta.', fail: 'No se pudo reproducir una voz en este dispositivo.', novoice: 'No se encontró una voz en español en este dispositivo; puede usarse otra voz.' }
  }[L] || null;
  if (!T) return;
  var synth = window.speechSynthesis, Utter = window.SpeechSynthesisUtterance;

  var ICON = {
    spk: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z"/><path d="M13.2 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10"/></svg>',
    play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="f" d="M6.5 4.2v11.6l9.3-5.8z"/></svg>',
    pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="f" d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z"/></svg>',
    prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5v10"/><path class="f" d="M15.5 4.8v10.4L7.5 10z"/></svg>',
    next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 5v10"/><path class="f" d="M4.5 4.8v10.4l8-5.2z"/></svg>',
    close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'
  };

  /* 표지의 한 줄: PDF 링크 바로 아래 */
  var cover = d.createElement('p'); cover.className = 'wpl-cover';
  var dl = main.querySelector('.wp-dl');
  if (dl && dl.parentNode) dl.parentNode.insertBefore(cover, dl.nextSibling); else main.insertBefore(cover, main.firstChild);
  if (!synth || !Utter) { cover.innerHTML = '<span class="wpl-hint"></span>'; cover.firstChild.textContent = T.none; return; }
  cover.innerHTML = '<button type="button" class="wpl-go">' + ICON.spk + '<span></span></button><span class="wpl-hint"></span>';
  cover.querySelector('.wpl-go span').textContent = T.start;
  var hint = cover.querySelector('.wpl-hint'); hint.textContent = T.hint;

  /* 읽을 단락: 표지의 제목 · 권 줄, 그리고 본문의 제목 · 문단 · 항. 판 알림 · 권리 · 링크 줄은 읽지 않는다 */
  var SKIP = '.wp-brand,.wp-edition,.wp-tag,.wp-by,.wp-rights,.wp-note,.wp-dl,.wpl-cover,.wp-toref,.wp-src-go,nav';
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
  function mark(s) {
    s = (s || '').trim(); var i = CIRC.indexOf(s);
    if (i >= 0) return L === 'ko' ? (i + 1) + '항. ' : (i + 1) + '. ';
    return s ? s + ' ' : '';
  }
  var UPTO = { ko: '$1에서 $2', en: '$1 to $2', es: '$1 a $2' }[L];
  function speech(s) {      /* 소리로 읽기 좋게: 숫자 사이의 줄표는 「에서 · to · a」, 가운뎃점 · 다른 줄표는 쉼, 꺾쇠 따옴표는 뺀다 */
    return s.replace(/(\d)\s*[–—~]\s*(\d)/g, UPTO).replace(/\s*[·•]\s*/g, ', ').replace(/\s*[—–]\s*/g, ', ').replace(/[「」『』]/g, '').replace(/\s+/g, ' ').trim();
  }
  function textOf(el) {
    var c = el.cloneNode(true), n = c.querySelectorAll('ol,ul'), i, m;
    for (i = 0; i < n.length; i++) n[i].parentNode.removeChild(n[i]);
    m = c.querySelector('.wp-m');
    var head = '';
    if (m && el.tagName === 'LI') { head = mark(m.textContent); m.parentNode.removeChild(m); }
    var hide = c.querySelectorAll('.wp-s, [aria-hidden="true"]');
    for (i = 0; i < hide.length; i++) hide[i].parentNode.removeChild(hide[i]);
    return { head: head, text: c.textContent };
  }
  var blocks = [], at = new Map(), part = '', sub = '';
  [].forEach.call(main.querySelectorAll('h1,h2,h3,h4,p,li'), function (el) {
    if (el.closest(SKIP)) return;
    if (el.tagName === 'P' && el.closest('li')) return;
    var got = textOf(el), raw = got.text.replace(/\s+/g, ' ').trim();
    if (!raw) return;
    if (el.tagName === 'H1' || el.tagName === 'H2') { part = raw; sub = ''; }
    else if (el.tagName === 'H3' || el.tagName === 'H4') sub = raw;
    at.set(el, blocks.length);
    blocks.push({ el: el, head: got.head, say: speech(raw), label: sub || part });
  });
  if (!blocks.length) return;

  /* 긴 단락은 문장마다 나눠 읽는다(한 번에 너무 길면 끊는 브라우저가 있음). 소수점(v0.5)은 자르지 않는다 */
  function chunks(s) {
    var parts = s.replace(/([.!?。？！]["'”’)\]]?)\s+/g, '$1\u0001').split('\u0001'), out = [], cur = '';
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      while (p.length > 240) {
        var cut = p.lastIndexOf(', ', 200); if (cut < 60) cut = p.lastIndexOf(' ', 200); if (cut < 60) cut = 200;
        if (cur) { out.push(cur); cur = ''; }
        out.push(p.slice(0, cut + 1).trim()); p = p.slice(cut + 1).trim();
      }
      if (cur.length > 24 && (cur + ' ' + p).length > 180) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) out.push(cur);
    return out;
  }
  var cache = {};
  function partsOf(i) {      /* 항 번호(「1항.」)는 첫 문장 앞에 붙여 따로 끊어 읽지 않게 */
    if (!cache[i]) { var c = chunks(blocks[i].say); if (c.length && blocks[i].head) c[0] = blocks[i].head + c[0]; cache[i] = c; }
    return cache[i];
  }

  /* 목소리: 이 언어의 목소리 가운데 기기의 기본 → 기기 안 → 첫 번째 */
  var voice = null;
  function pickVoice() {
    var vs = synth.getVoices() || [], m = vs.filter(function (v) { return (v.lang || '').toLowerCase().replace('_', '-').indexOf(L) === 0; });
    voice = m.filter(function (v) { return v.default; })[0] || m.filter(function (v) { return v.localService; })[0] || m[0] || null;
    if (vs.length) hint.textContent = voice ? T.hint : T.hint + ' ' + T.novoice;
  }
  pickVoice();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); else synth.onvoiceschanged = pickVoice;

  /* 오른쪽 아래: 작은 단추(닫혀 있을 때) · 막대(읽는 동안) */
  var dock = d.createElement('div'); dock.className = 'wpl-dock';
  dock.innerHTML = '<button type="button" class="wpl-fab">' + ICON.spk + '<span class="wpl-t"></span></button>' +
    '<div class="wpl-bar" role="group" hidden><span class="wpl-now"><b></b></span>' +
    '<button type="button" class="wpl-prev">' + ICON.prev + '</button><button type="button" class="wpl-play"></button>' +
    '<button type="button" class="wpl-next">' + ICON.next + '</button><button type="button" class="wpl-rate"></button>' +
    '<button type="button" class="wpl-x">' + ICON.close + '</button></div>';
  d.body.appendChild(dock);
  var fab = dock.querySelector('.wpl-fab'), bar = dock.querySelector('.wpl-bar'), now = dock.querySelector('.wpl-now b');
  var bPlay = dock.querySelector('.wpl-play'), bRate = dock.querySelector('.wpl-rate');
  fab.querySelector('.wpl-t').textContent = T.listen; fab.setAttribute('aria-label', T.fab); fab.title = T.fab;
  bar.setAttribute('aria-label', T.listen);
  [['.wpl-prev', T.prev], ['.wpl-next', T.next], ['.wpl-rate', T.rate], ['.wpl-x', T.close]].forEach(function (p) { var b = dock.querySelector(p[0]); b.setAttribute('aria-label', p[1]); b.title = p[1]; });

  var RATES = [1, 1.25, 1.5, 0.8], st = { i: 0, c: 0, open: false, playing: false, follow: true, tok: 0, r: 0 };
  try { var sr = parseFloat(localStorage.getItem('onduru-wpl-rate')); if (RATES.indexOf(sr) >= 0) st.r = RATES.indexOf(sr); } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function paintRate() { bRate.textContent = RATES[st.r] + '×'; bRate.setAttribute('aria-label', T.rate + ' ' + RATES[st.r] + '×'); }
  function paintPlay() {
    bPlay.innerHTML = st.playing ? ICON.pause : ICON.play;
    var v = st.playing ? T.pause : T.resume; bPlay.setAttribute('aria-label', v); bPlay.title = v;
  }
  paintRate(); paintPlay();

  /* 바닥 두 줄의 높이를 재어 막대를 그 위에 띄운다 */
  function measure() {
    var fs = d.querySelectorAll('.site-foot'), h = 0, i;
    for (i = 0; i < fs.length; i++) if (fs[i].offsetHeight) { h = fs[i].getBoundingClientRect().height; break; }
    root.style.setProperty('--wpl-foot', Math.round(h) + 'px');
  }
  measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure); window.addEventListener('onduru:head', measure);
  if (window.ResizeObserver) { var f0 = d.querySelector('.site-foot'); if (f0) new ResizeObserver(measure).observe(f0); }

  /* 표지의 단추가 보이는 동안은 오른쪽 아래 단추를 숨긴다(같은 일을 두 번 보이지 않게) */
  var coverSeen = false;
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { coverSeen = es[0].isIntersecting; showFab(); }).observe(cover);
  function showFab() { fab.hidden = st.open || coverSeen; }
  showFab();

  function headH() { return parseFloat(getComputedStyle(root).getPropertyValue('--head-h')) || 0; }
  function topLimit() {      /* 붙은 머리 밑 — 휴대폰에서는 그 밑의 목록 띠까지 */
    var top = headH() + 8, band = d.querySelector('nav.wp-index'), r;
    if (band) { r = band.getBoundingClientRect(); if (r.top <= top + 2 && r.bottom > top && r.height < innerHeight * 0.3) top = r.bottom + 8; }
    return top;
  }
  function bottomLimit() { return innerHeight - ((bar.hidden ? 0 : bar.offsetHeight) + (parseFloat(getComputedStyle(root).getPropertyValue('--wpl-foot')) || 0) + 20); }
  function follow(el) {
    var r = el.getBoundingClientRect(), T = topLimit(), B = bottomLimit();
    if (r.top >= T && r.bottom <= B) return;
    var dy = r.height > B - T ? r.top - T : r.top - T - (B - T - r.height) / 2;
    window.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
  }
  function mark_(i) {
    var old = main.querySelector('.wpl-on'); if (old) old.classList.remove('wpl-on');
    var b = blocks[i]; b.el.classList.add('wpl-on'); now.textContent = b.label;
    if (st.follow) follow(b.el);
  }
  function go(i) { st.i = Math.max(0, Math.min(blocks.length - 1, i)); st.c = 0; mark_(st.i); }

  function speak() {
    var tok = ++st.tok, p = partsOf(st.i);
    if (synth.speaking || synth.pending) synth.cancel();
    if (!p.length) { advance(tok); return; }
    var u = new Utter(p[st.c]);
    u.lang = TAG; if (voice) u.voice = voice; u.rate = RATES[st.r];
    u.onstart = function () { u.started = true; };
    u.onend = function () { if (tok === st.tok && st.playing) advance(tok); };
    u.onerror = function (e) { if (tok !== st.tok || !st.playing) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; fail(); };
    st.u = u;      /* 붙잡아 두어야 끝 알림(onend)이 사라지지 않는다 */
    synth.speak(u);
    watch(tok, u, 700);
  }
  /* 멈춘 바로 뒤에 다시 말하게 하면 아무 소리도 내지 않는 브라우저가 있다 — 잠깐 뒤에도 시작하지 않았으면 한 번 더, 그래도 안 되면 알린다 */
  function watch(tok, u, ms) {
    setTimeout(function () {
      if (tok !== st.tok || !st.playing || u.started || synth.speaking) return;
      if (!u.retried) { u.retried = true; synth.cancel(); synth.speak(u); watch(tok, u, 1500); } else fail();
    }, ms);
  }
  function fail() { st.playing = false; ++st.tok; try { synth.cancel(); } catch (e) {} paintPlay(); now.textContent = T.fail; }
  function advance(tok) {
    if (tok !== st.tok) return;
    if (st.c + 1 < partsOf(st.i).length) { st.c++; speak(); return; }
    if (st.i + 1 < blocks.length) { go(st.i + 1); speak(); return; }
    st.playing = false; ++st.tok; paintPlay();      /* 끝까지 읽음: 막대는 남겨 두어 앞으로 돌아갈 수 있게 */
  }
  function openBar() { st.open = true; bar.hidden = false; root.classList.add('wpl-open'); showFab(); measure(); }
  function play(from) {
    openBar(); st.follow = true;
    if (typeof from === 'number') go(from); else mark_(st.i);
    st.playing = true; paintPlay(); speak();
  }
  function pause() { st.playing = false; ++st.tok; synth.cancel(); paintPlay(); }
  function close() {
    pause(); st.open = false; bar.hidden = true; root.classList.remove('wpl-open');
    var old = main.querySelector('.wpl-on'); if (old) old.classList.remove('wpl-on');
    showFab(); fab.focus({ preventScroll: true });
  }
  function firstVisible() {
    var top = topLimit(), i, r;
    for (i = 0; i < blocks.length; i++) { r = blocks[i].el.getBoundingClientRect(); if (r.height && r.bottom > top + 4) return i; }
    return 0;
  }

  cover.querySelector('.wpl-go').addEventListener('click', function () { play(0); });
  fab.addEventListener('click', function () { play(firstVisible()); });
  bPlay.addEventListener('click', function () { if (st.playing) pause(); else play(); });
  dock.querySelector('.wpl-prev').addEventListener('click', function () { var w = st.playing; go(st.c > 0 ? st.i : st.i - 1); st.follow = true; if (w) speak(); });
  dock.querySelector('.wpl-next').addEventListener('click', function () { var w = st.playing; if (st.i + 1 < blocks.length) { go(st.i + 1); st.follow = true; if (w) speak(); } });
  bRate.addEventListener('click', function () {
    st.r = (st.r + 1) % RATES.length; paintRate();
    try { localStorage.setItem('onduru-wpl-rate', String(RATES[st.r])); } catch (e) {}
    if (st.playing) speak();      /* 읽던 문장을 새 빠르기로 다시 */
  });
  dock.querySelector('.wpl-x').addEventListener('click', close);

  /* 읽는 동안 단락을 누르면 거기서부터. 링크 · 단추 · 글 고르기는 그대로 둔다 */
  main.addEventListener('click', function (e) {
    if (!st.open || e.defaultPrevented || e.button) return;
    if (e.target.closest('a,button,input,label,summary,.wpl-cover')) return;
    try { if (String(window.getSelection && getSelection() || '').trim()) return; } catch (x) {}
    var el = e.target.closest('li,p,h1,h2,h3,h4');
    while (el && !at.has(el)) el = el.parentElement && el.parentElement.closest('li,p,h1,h2,h3,h4');
    if (el) play(at.get(el));
  });
  /* 손으로 화면을 움직이면 따라 내리기를 쉰다 — 단추를 누르면 다시 따라간다 */
  var still = function () { if (st.playing) st.follow = false; };
  window.addEventListener('wheel', still, { passive: true }); window.addEventListener('touchmove', still, { passive: true });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.open) close(); });
  window.addEventListener('pagehide', function () { st.playing = false; ++st.tok; try { synth.cancel(); } catch (e) {} });
})();
