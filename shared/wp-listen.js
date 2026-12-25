/* ONDURU — 「듣기」 · 2026-12-10 (백서 → 발자취 · 방법론 · 시뮬레이션)
 * On 12-10 19:40 「음성으로 읽을수 있는 기능을 추가해줄래」 · 20:18 「발자취 방법론 시뮬레이션도 음성을 동일하게 반영해줄수 있어」.
 * 브라우저의 소리 읽기(Web Speech API · speechSynthesis)로 기기에 들어 있는 목소리를 먼저 쓴다.
 *   기기에 그 언어의 목소리가 없으면 브라우저의 온라인 목소리로 읽는다 — 그때는 읽는 글이 그 목소리를 제공하는 서비스로 전송되므로, 표지의 안내 문장으로 알린다.
 * 표지 · 본문을 단락(제목 · 문단 · 항)마다 차례로 읽고, 읽는 단락을 신호색으로 짚으며 화면을 따라 내린다.
 * 표지의 단추는 처음부터, 오른쪽 아래의 작은 단추는 지금 보는 곳부터. 읽는 동안 단락을 누르면 거기서부터.
 * 멈춤은 읽던 문장의 처음으로 돌아가 다시 읽는 방식(일부 브라우저의 pause가 믿을 만하지 않아서).
 * 발자취처럼 칸을 하나씩 보이는 쪽에서는, 읽기가 다음 칸에 닿으면 그 칸을 연다(목록의 그 칸을 누른 것과 같게).
 * 그림(svg) · 단추 · 움직이는 장치의 글 · 「→」 링크 줄은 읽지 않는다. 한국어 쪽의 영어 칸 이름(Why 등)은 영어 목소리로.
 * 20:33 「전시를 제외 하고 … 모든 서브패이지도 음성을 반영해줘」 — 글 묶음 · record · Profile · Architecture에도.
 * record처럼 한 쪽에 세 언어가 있고 단추로 바꾸는 쪽은, 언어가 바뀌면 보이는 본문으로 다시 짓는다.
 * 20:45 「해당 문장이 자동으로 화면이 표시되게 … 본문에 해당 위치가 자동으로 이동되지 않아」 — 읽는 문장을 짚고, 그 문장을 따라 화면을 움직인다.
 *   손으로 화면을 움직이면 잠깐(4초) 쉬었다가 다음 문장부터 다시 따라간다.
 * 2026-12-15 14:48 「크롬에서 모든 페이지에 영어 목소리가 이상해」 — 영어 목소리를 고르는 차례를 고쳤다(아래 「목소리」).
 *   같은 날 On의 결정 「기기 목소리 먼저」: 기기에 없을 때만 온라인 목소리로 읽고, 안내 문장을 사실대로 적는다.
 *   16:09 「English 만 고친걸로 할께」 「나머지는 그대로 지금처럼 그대로」: 한국어 · 스페인어 목소리를 고르는 차례는 그대로 두었다.
 * 2026-12-25 18:16 「다시 이전 버튼으로 해당 화면이 돌아올때... 음성이 제대로 작동이 안되는 문제를 해결해줘」 — 읽다가 링크로 다른 쪽에 갔다가 돌아오면 읽던 문장에서 이어 읽는다(아래 「돌아올 때」). */
(function () {
  'use strict';
  var d = document, root = d.documentElement, inst = null, frame = null;
  /* 사파리 엔진은 되살아난 쪽의 목소리를 깨우지 못한다 — 말하라고 해도 시작도 끝도 오지 않고, 멈췄다가 다시 시켜도 같다
     (2026-12-25 확인. 알림을 가장 나중에 만든 speechSynthesis 에만 보내는 것으로 보인다). 보이지 않는 틀을 새로 하나 두면 그 목소리는 제대로 읽는다.
     되살아날 때마다 새 틀로 바꾼다. 듣기가 없는 보기에서 되살아난 때도 해 둔다 */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted || !/Apple/.test(navigator.vendor || '')) return;
    try {
      var f = d.createElement('iframe'); f.hidden = true; f.setAttribute('aria-hidden', 'true'); d.body.appendChild(f);
      if (!f.contentWindow.speechSynthesis || !f.contentWindow.SpeechSynthesisUtterance) { f.remove(); return; }
      if (frame) frame.remove(); frame = f;
    } catch (x) {}
  });
  function pickMain() {      /* 보이는 본문(record는 언어마다 본문이 따로 있음) */
    var ms = d.querySelectorAll('main'), i;
    for (i = 0; i < ms.length; i++) if (getComputedStyle(ms[i]).display !== 'none') return ms[i];
    return ms[0] || null;
  }
  function start(main) {
  if (!main) return null;
  var offs = [];
  function on(t, ty, fn, o) { if (!t || !t.addEventListener) return; t.addEventListener(ty, fn, o); offs.push(function () { try { if (t.removeEventListener) t.removeEventListener(ty, fn, o); } catch (e) {} }); }
  var L = (main.getAttribute('lang') || root.getAttribute('lang') || 'ko').slice(0, 2).toLowerCase();
  /* 읽는 범위: 본문, 그리고 본문 바로 앞의 머리글(사이트 머리가 아닌 것 — 글 목차 쪽) */
  var scopes = [main], hd = main.previousElementSibling;
  if (hd && hd.tagName === 'HEADER' && !hd.classList.contains('site-head')) scopes.unshift(hd);
  function qa(sel) { var out = []; scopes.forEach(function (sc) { [].push.apply(out, sc.querySelectorAll(sel)); }); return out; }
  function inScope(el) { return scopes.some(function (sc) { return sc.contains(el); }); }
  var TAGS = { ko: 'ko-KR', en: 'en-US', es: 'es-ES' };
  var T = {
    ko: { listen: '듣기', start: '소리 내어 듣기', hint: '이 기기에 들어 있는 목소리로 처음부터 읽습니다. 읽는 동안 단락을 누르면 거기서부터 읽습니다.', fab: '지금 보는 곳부터 듣기',
          pause: '일시정지', resume: '이어 듣기', prev: '앞 단락', next: '다음 단락', rate: '읽는 빠르기', close: '듣기 닫기',
          none: '이 브라우저에서는 소리 내어 읽기를 쓸 수 없습니다.', fail: '이 기기에서 목소리를 낼 수 없습니다.', novoice: '이 기기에서 한국어 목소리를 찾지 못했습니다. 다른 목소리로 읽힐 수 있습니다.',
          online: '이 기기에 한국어 목소리가 없어 브라우저의 온라인 목소리로 처음부터 읽습니다. 읽는 글은 그 목소리를 제공하는 서비스로 전송됩니다. 읽는 동안 단락을 누르면 거기서부터 읽습니다.',
          part: '{x}로 된 부분은 이 기기에 목소리가 없어 브라우저의 온라인 목소리로 읽으며, 그 글은 그 목소리를 제공하는 서비스로 전송됩니다.', and: ' · ', names: { en: '영어', es: '스페인어' } },
    en: { listen: 'Listen', start: 'Read aloud', hint: 'Reads from the beginning with a voice on your device. While it reads, tap a paragraph to continue from there.', fab: 'Listen from here',
          pause: 'Pause', resume: 'Resume', prev: 'Previous paragraph', next: 'Next paragraph', rate: 'Reading speed', close: 'Close listening',
          none: 'This browser cannot read aloud.', fail: 'No voice could be played on this device.', novoice: 'No English voice was found on this device; another voice may be used.',
          online: 'This device has no English voice, so the browser’s online voice reads from the beginning. The text being read is sent to the service that provides that voice. While it reads, tap a paragraph to continue from there.',
          part: 'Parts written in {x} are read by the browser’s online voice because this device has no voice for them, and that text is sent to the service that provides the voice.', and: ' and ', names: { ko: 'Korean', es: 'Spanish' } },
    es: { listen: 'Escuchar', start: 'Leer en voz alta', hint: 'Lee desde el principio con una voz de tu dispositivo. Mientras lee, toca un párrafo para seguir desde ahí.', fab: 'Escuchar desde aquí',
          pause: 'Pausa', resume: 'Continuar', prev: 'Párrafo anterior', next: 'Párrafo siguiente', rate: 'Velocidad de lectura', close: 'Cerrar la lectura',
          none: 'Este navegador no puede leer en voz alta.', fail: 'No se pudo reproducir una voz en este dispositivo.', novoice: 'No se encontró una voz en español en este dispositivo; puede usarse otra voz.',
          online: 'Este dispositivo no tiene una voz en español, así que se lee desde el principio con la voz en línea del navegador. El texto que se lee se envía al servicio que ofrece esa voz. Mientras lee, toca un párrafo para seguir desde ahí.',
          part: 'Las partes escritas en {x} se leen con la voz en línea del navegador porque este dispositivo no tiene voz para ellas, y ese texto se envía al servicio que ofrece la voz.', and: ' y ', names: { ko: 'coreano', en: 'inglés' } }
  }[L] || null;
  if (!T) return null;
  var from_ = (frame && frame.contentWindow) || window, synth = from_.speechSynthesis, Utter = from_.SpeechSynthesisUtterance;

  var ICON = {
    spk: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z"/><path d="M13.2 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10"/></svg>',
    play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="f" d="M6.5 4.2v11.6l9.3-5.8z"/></svg>',
    pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="f" d="M5.5 4.5h3v11h-3zM11.5 4.5h3v11h-3z"/></svg>',
    prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5v10"/><path class="f" d="M15.5 4.8v10.4L7.5 10z"/></svg>',
    next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 5v10"/><path class="f" d="M4.5 4.8v10.4l8-5.2z"/></svg>',
    close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'
  };

  /* 표지의 한 줄: 백서는 PDF 링크 바로 아래, 다른 쪽은 머리글(page-head)의 끝 */
  var cover = d.createElement('p'); cover.className = 'wpl-cover';
  var dl = main.querySelector('.wp-dl'), ph = main.querySelector('.page-head') || main.querySelector('header.lead');
  if (dl && dl.parentNode) dl.parentNode.insertBefore(cover, dl.nextSibling);
  else if (ph) ph.appendChild(cover);
  else if (scopes[0] !== main) scopes[0].appendChild(cover);
  else main.insertBefore(cover, main.firstChild);
  if (!synth || !Utter) { cover.innerHTML = '<span class="wpl-hint"></span>'; cover.firstChild.textContent = T.none; return { destroy: function () { cover.remove(); } }; }
  cover.innerHTML = '<button type="button" class="wpl-go">' + ICON.spk + '<span></span></button><span class="wpl-hint"></span>';
  cover.querySelector('.wpl-go span').textContent = T.start;
  var hint = cover.querySelector('.wpl-hint'); hint.textContent = T.hint;

  /* 읽을 단락: 제목 · 문단 · 항 · 낱말 칸(dt · dd) · 인용 · 표의 줄, 그리고 그 밖에 글만 담은 칸(div).
     판 알림 · 권리 · 링크 줄 · 그림 · 단추 · 움직이는 장치는 읽지 않는다 */
  var SKIP = 'nav,svg,button,script,style,noscript,template,select,textarea,input,.ctl,.capnow,.more,.index-tail,.wpl-cover,[aria-hidden="true"],' +
             '.wp-brand,.wp-edition,.wp-tag,.wp-by,.wp-rights,.wp-note,.wp-dl,.wp-toref,.wp-src-go';
  var CAND = 'h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,blockquote,tr,caption', HEAD = /^H[1-5]$/;
  var PARTS = 'h1,h2,h3,h4,h5,h6,p,div,dt,dd,figcaption,cite,tr,td,th,caption,blockquote';
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
  function mark(s) {
    s = (s || '').trim(); var i = CIRC.indexOf(s);
    if (i >= 0) return L === 'ko' ? (i + 1) + '항. ' : (i + 1) + '. ';
    return s ? s + ' ' : '';
  }
  var UPTO = { ko: '$1에서 $2', en: '$1 to $2', es: '$1 a $2' }[L];
  function speech(s) {      /* 소리로 읽기 좋게: 범위의 줄표는 「에서 · to · a」, 가운뎃점 · 화살표 · ×  · 다른 줄표는 쉼, 꺾쇠 따옴표는 뺀다 */
    s = s.replace(/(\d[년월일]?)\s*[–—~]\s*(\d)/g, UPTO);                                 /* 1–3 · 10월 — 12월 */
    if (L !== 'ko') s = s.replace(/([A-Za-zÀ-ÿ0-9])–([A-Za-zÀ-ÿ0-9])/g, UPTO);            /* October–December */
    return s.replace(/\s*[·•]\s*/g, ', ').replace(/\s*[→←⇒↗↘]\s*/g, ', ').replace(/\s+×\s+/g, ', ').replace(/\s*[—–]\s*/g, ', ')
            .replace(/[「」『』]/g, '').replace(/(,\s*){2,}/g, ', ').replace(/\s+/g, ' ').trim();
  }
  var tabNav = d.querySelector('nav.index[data-tabs]');
  function tabSec(h) { return !!(tabNav && h.id && tabNav.querySelector('a[href="#' + h.id + '"]')); }
  function usable(el) {
    if (el.closest(SKIP)) return false;
    var h = el.closest('[hidden]'); if (h && !tabSec(h)) return false;      /* 닫힌 칸(발자취)은 읽을 때 연다 */
    var cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  function textOf(el) {
    var all = el.querySelectorAll('*'), marked = [], n, i, m, head = '', ds;
    for (i = 0; i < all.length; i++) {      /* 눈에 따로 서는 칸(블록 · 칩)은 읽을 때도 쉼을 둔다 — 낱말이 붙어 읽히지 않게 */
      ds = getComputedStyle(all[i]).display;
      if (ds && ds !== 'inline' && ds !== 'contents' && ds !== 'none') { all[i].setAttribute('data-wpl-b', ''); marked.push(all[i]); }
    }
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('br'), function (b) { b.parentNode.replaceChild(d.createTextNode(' '), b); });      /* 줄바꿈은 띄움으로 */
    for (i = 0; i < marked.length; i++) marked[i].removeAttribute('data-wpl-b');
    if (el.tagName === 'LI') { n = c.querySelectorAll('ol,ul'); for (i = 0; i < n.length; i++) n[i].parentNode.removeChild(n[i]); }      /* 안의 목록은 따로 읽는다 */
    m = c.querySelector('.wp-m');
    if (m && el.tagName === 'LI') { head = mark(m.textContent); m.parentNode.removeChild(m); }
    n = c.querySelectorAll(SKIP + ',.wp-s'); for (i = 0; i < n.length; i++) if (n[i].parentNode) n[i].parentNode.removeChild(n[i]);
    n = c.querySelectorAll(PARTS + ',[data-wpl-b]'); for (i = 0; i < n.length; i++) n[i].appendChild(d.createTextNode('\u0001'));      /* 안의 제목 · 문단 사이에 쉼 */
    var t = c.textContent.replace(/\s+/g, ' ').replace(/^[\s\u0001]+|[\s\u0001]+$/g, '');
    t = t.replace(/([.!?。？！:;,…])?\s*\u0001[\s\u0001]*/g, function (x, p) { return p ? p + ' ' : '. '; });
    return { head: head, text: t.trim() };
  }
  function langOf(el, text) {      /* 칸 전체가 다른 언어로 적힌 때(예: 한국어 쪽의 「Why」)는 그 언어의 목소리로 */
    var own = ((el.closest('[lang]') || root).getAttribute('lang') || L).slice(0, 2).toLowerCase(), xs = el.querySelectorAll('[lang]'), i;
    for (i = 0; i < xs.length; i++) if (xs[i].textContent.replace(/\s+/g, ' ').trim() === text) return xs[i].getAttribute('lang').slice(0, 2).toLowerCase();
    return TAGS[own] ? own : L;
  }
  var picked = [];
  qa(CAND).forEach(function (el) {
    if (!usable(el)) return;
    var up = el.parentElement && el.parentElement.closest(CAND);
    if (up && inScope(up) && !(el.tagName === 'LI' && up.tagName === 'LI')) return;      /* 바깥 칸이 함께 읽는다(안의 목록 항목만 따로) */
    picked.push(el);
  });
  qa('button').forEach(function (el) {      /* 단추는 읽지 않되, 글을 담은 단추(Architecture의 「한 바퀴」 걸음)는 읽는다 */
    if (el.children.length < 2 || el.textContent.replace(/\s+/g, ' ').trim().length < 20 || (el.parentElement && el.parentElement.closest(SKIP))) return;      /* 이름표 하나뿐인 단추(「Point to it in the ledger」)는 빼고 */
    var h = el.closest('[hidden]'); if (h && !tabSec(h)) return;
    if (getComputedStyle(el).display !== 'none') picked.push(el);
  });
  qa('div, header > span').forEach(function (el) {      /* 글만 담은 칸(예: 시뮬레이션의 세 가지 사회 · record 머리글의 날짜 줄) */
    if (!usable(el) || el.closest(CAND) || el.querySelector(CAND + ',div,figure,svg')) return;
    if (el.textContent.trim()) picked.push(el);
  });
  picked.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
  var blocks = [], at = new Map(), part = '', sub = '';
  picked.forEach(function (el) {
    var got = textOf(el), raw = got.text;
    if (!raw || !/[\p{L}\p{N}]/u.test(raw)) return;
    var links = el.querySelectorAll('a'), rest = raw;      /* 링크만 늘어선 줄(「한국어 · English · Español」)은 읽지 않는다 */
    if (links.length >= 2) { [].forEach.call(links, function (a) { rest = rest.split(a.textContent.replace(/\s+/g, ' ').trim()).join(''); }); if (!/[\p{L}\p{N}]/u.test(rest)) return; }
    var label;
    if (el.tagName === 'H1' || el.tagName === 'H2') { part = raw; sub = ''; label = raw; }
    else if (HEAD.test(el.tagName)) { sub = raw; label = raw; }
    else { var hh = el.querySelector('h3,h4,h5'); label = hh ? hh.textContent.replace(/\s+/g, ' ').trim() : (sub || part); }
    at.set(el, blocks.length);
    blocks.push({ el: el, head: got.head, say: speech(raw), label: label, lang: langOf(el, raw) });
  });
  if (!blocks.length) return { destroy: function () { cover.remove(); } };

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
      if (cur.length > 24) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p;      /* 한 문장씩(아주 짧은 것만 다음 문장과 함께) — 짚는 띠와 화면이 문장을 따라가게 */
    });
    if (cur) out.push(cur);
    return out;
  }
  var cache = {};
  function partsOf(i) {      /* 항 번호(「1항.」)는 첫 문장 앞에 붙여 따로 끊어 읽지 않게 */
    if (!cache[i]) { var c = chunks(blocks[i].say); if (c.length && blocks[i].head) c[0] = blocks[i].head + c[0]; cache[i] = c; }
    return cache[i];
  }

  /* 읽는 문장이 본문의 어디인지: 단락의 글자(문자 · 숫자만)를 늘어놓고, 문장의 앞 · 끝 글자로 찾는다.
     찾은 자리는 화면을 옮기는 데 쓰고, 되는 브라우저에서는 그 문장에 옅은 띠를 칠한다(CSS Custom Highlight). */
  var raws = {}, WORD = /[\p{L}\p{N}]/u, EXCL = SKIP + ',.wp-m,.wp-s';
  function rawOf(i) { return raws[i] || (raws[i] = chunks(blocks[i].say)); }
  function norm(x) { return x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }
  function letters(b) {
    if (b.K != null) return b;
    var K = '', map = [], el = b.el;
    try {
      var w = d.createTreeWalker(el, 4), n, p, x, k, t, ch;
      while ((n = w.nextNode())) {
        p = n.parentElement; if (!p) continue;
        x = p.closest(EXCL); if (x && x !== el && el.contains(x)) continue;
        if (el.tagName === 'LI') { x = p.closest('ol,ul'); if (x && el.contains(x)) continue; }
        t = n.nodeValue;
        for (k = 0; k < t.length; k++) { ch = t.charAt(k); if (WORD.test(ch)) { K += ch.toLowerCase(); map.push([n, k]); } }
      }
    } catch (e) {}
    b.K = K; b.map = map; b.ends = []; return b;
  }
  function rangeOf(i, c) {
    var b = letters(blocks[i]), K = b.K; if (!K) return null;
    var n = norm(rawOf(i)[c] || ''); if (!n) return null;
    var from = c > 0 && b.ends[c - 1] != null ? b.ends[c - 1] : 0;
    var s0 = K.indexOf(n.slice(0, 8), from); if (s0 < 0) s0 = K.indexOf(n.slice(0, 4), from); if (s0 < 0) return null;
    var tl = n.slice(-8), e = K.indexOf(tl, Math.max(s0, s0 + n.length - tl.length - 16));
    e = e < 0 ? Math.min(K.length - 1, s0 + n.length - 1) : e + tl.length - 1;
    if (e < s0) e = s0;
    b.ends[c] = e + 1;
    try { var r = d.createRange(); r.setStart(b.map[s0][0], b.map[s0][1]); r.setEnd(b.map[e][0], b.map[e][1] + 1); return r; } catch (x) { return null; }
  }
  var HL = window.CSS && CSS.highlights && window.Highlight ? CSS.highlights : null;
  function paintRange(r) { if (!HL) return; try { if (r) HL.set('wpl-now', new Highlight(r)); else HL.delete('wpl-now'); } catch (e) {} }

  /* 목소리: 언어마다 하나를 고른다.
   * 한국어 · 스페인어 — 2026-12-10의 차례 그대로: 기기의 기본 → 기기 안 → 첫 번째.
   * 영어 — 2026-12-15에 고친 차례: 효과음 목소리는 맨 뒤 → 기기 안 → 기기의 기본 → 대표 여성 목소리 → 옛 합성 목소리는 뒤로 → 지역(en-US) → 목록 차례.
   *   기기에 영어 목소리가 없을 때만 브라우저의 온라인 목소리가 된다.
   * 크롬은 「기기의 기본」 표시를 시스템 언어의 목소리 하나에만 붙인다. 그래서 한국어 맥의 크롬에서 영어는 「기기 안의 첫 목소리」,
   *   곧 이름 차례로 맨 앞인 효과음 목소리(Albert)가 되었다(2026-12-15 On의 크롬에서 확인).
   * On 12-15 16:09 「English 만 고친걸로 할께」 「나머지는 그대로 지금처럼 그대로」 — 그래서 한국어 · 스페인어는 손대지 않았다. */
  var FX = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox)(?=$|[\s(])/i,
      FX_ID = /\.voice\.(albert|badnews|bahh|bells|boing|bubbles|cellos|deranged|goodnews|hysterical|organ|princess|trinoids|whisper|zarvox)$/i,
      OLD = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph)(?=$|[\s(])/i,
      OLD_ID = /eloquence|\.voice\.(fred|junior|kathy|ralph)$/i,
      FIRST = [/^samantha(?=$|[\s(])/i, /\bzira\b/i, /\b(aria|jenny)\b/i];
  function tagOf(v) { return (v.lang || '').toLowerCase().replace('_', '-'); }
  function grade(v, plain) {      /* 영어 목소리의 등급 — 작을수록 먼저 */
    var n = v.name || '', id = v.voiceURI || '', p = FIRST.length, i;
    for (i = 0; i < FIRST.length; i++) if (FIRST[i].test(n)) { p = i; break; }
    return [FX.test(n) || FX_ID.test(id) ? 1 : 0, v.localService === false ? 1 : 0, plain || v.default ? 0 : 1, p,
            OLD.test(n) || OLD_ID.test(id) ? 1 : 0, tagOf(v) === TAGS.en.toLowerCase() ? 0 : 1];
  }
  var voices = {};
  function notice() {      /* 표지의 안내 문장: 온라인 목소리로 읽는 글이 있으면 그 사실을 적는다 */
    var v = voices[L], seen = {}, far = [];
    if (!v) return T.hint + ' ' + T.novoice;
    if (v.localService === false) return T.online;
    blocks.forEach(function (b) {
      var k = b.lang;
      if (!k || k === L || seen[k]) return;
      seen[k] = 1;
      if (voices[k] && voices[k].localService === false && T.names[k]) far.push(T.names[k]);
    });
    return far.length ? T.hint + ' ' + T.part.replace('{x}', far.join(T.and)) : T.hint;
  }
  function pickVoice() {
    var vs = synth.getVoices() || [];
    Object.keys(TAGS).forEach(function (k) {
      var m = vs.filter(function (v) { return tagOf(v).indexOf(k) === 0; }), best = null, bg = null, plain;
      if (k !== 'en') {      /* 한국어 · 스페인어: 기기의 기본 → 기기 안 → 첫 번째 */
        voices[k] = m.filter(function (v) { return v.default; })[0] || m.filter(function (v) { return v.localService; })[0] || m[0] || null;
        return;
      }
      plain = !m.some(function (v) { return v.default; }) || m.every(function (v) { return v.default; });      /* 기본 표시가 없거나 모두에 붙어 있으면 가릴 것이 없다 */
      m.forEach(function (v) {
        var g = grade(v, plain), i = 0;
        if (bg) { while (i < g.length && g[i] === bg[i]) i++; if (i === g.length || g[i] > bg[i]) return; }
        best = v; bg = g;
      });
      voices[k] = best;
    });
    if (vs.length) hint.textContent = notice();
  }
  pickVoice();
  if (synth.addEventListener) on(synth, 'voiceschanged', pickVoice); else synth.onvoiceschanged = pickVoice;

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

  var RATES = [1, 1.25, 1.5, 0.8], st = { i: 0, c: 0, open: false, playing: false, follow: true, hand: -1e9, tok: 0, r: 0, auto: false, cut: 0, ok: false, stop: -1e9, due: 0 };
  var APPLE = /Apple/.test(navigator.vendor || '');      /* 사파리 엔진(아이폰의 모든 브라우저를 포함) */
  try { var sr = parseFloat(localStorage.getItem('onduru-wpl-rate')); if (RATES.indexOf(sr) >= 0) st.r = RATES.indexOf(sr); } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function paintRate() { bRate.textContent = RATES[st.r] + '×'; bRate.setAttribute('aria-label', T.rate + ' ' + RATES[st.r] + '×'); }
  function paintPlay() {
    var on_ = st.playing && !st.auto;      /* 돌아와 저절로 잇는 때는 소리가 나기 시작해야 「일시정지」로 바꾼다 */
    bPlay.innerHTML = on_ ? ICON.pause : ICON.play;
    var v = on_ ? T.pause : T.resume; bPlay.setAttribute('aria-label', v); bPlay.title = v;
  }
  paintRate(); paintPlay();

  /* 바닥 두 줄의 높이를 재어 막대를 그 위에 띄운다 */
  function measure() {
    var fs = d.querySelectorAll('.site-foot'), h = 0, i;
    for (i = 0; i < fs.length; i++) if (fs[i].offsetHeight) { h = fs[i].getBoundingClientRect().height; break; }
    root.style.setProperty('--wpl-foot', Math.round(h) + 'px');
  }
  measure(); on(window, 'resize', measure); on(window, 'load', measure); on(window, 'onduru:head', measure);
  var ro = null; if (window.ResizeObserver) { var f0 = d.querySelector('.site-foot'); if (f0) { ro = new ResizeObserver(measure); ro.observe(f0); } }

  /* 표지의 단추가 보이는 동안은 오른쪽 아래 단추를 숨긴다(같은 일을 두 번 보이지 않게) */
  /* 머리 · 목록 띠 밑에 가린 것은 보이지 않는 것으로 친다 */
  var coverSeen = false, raf = 0;
  function seeCover() {
    raf = 0; var r = cover.getBoundingClientRect();
    coverSeen = r.height > 0 && r.bottom > topLimit() + 8 && r.top < bottomLimit(); showFab();
  }
  function showFab() { fab.hidden = st.open || coverSeen; }
  on(window, 'scroll', function () { if (!raf) raf = requestAnimationFrame(seeCover); }, { passive: true });
  on(window, 'resize', function () { if (!raf) raf = requestAnimationFrame(seeCover); });

  function headH() { return parseFloat(getComputedStyle(root).getPropertyValue('--head-h')) || 0; }
  function topLimit() {      /* 붙은 머리 밑 — 휴대폰에서는 그 밑의 목록 띠까지 */
    var top = headH() + 8, band = d.querySelector('nav.index'), r;
    if (band) { r = band.getBoundingClientRect(); if (r.top <= top + 2 && r.bottom > top && r.height < innerHeight * 0.3) top = r.bottom + 8; }
    return top;
  }
  function bottomLimit() { return innerHeight - ((bar.hidden ? 0 : bar.offsetHeight) + (parseFloat(getComputedStyle(root).getPropertyValue('--wpl-foot')) || 0) + 20); }
  /* 읽는 문장(또는 단락)이 머리와 막대 사이에 다 보이지 않으면, 그 위쪽 셋째 자리로 옮긴다(앞으로 읽을 줄이 아래에 보이게) */
  function followRect(r) {
    var T = topLimit(), B = bottomLimit();
    if (!r || !r.height || (r.top >= T && r.bottom <= B)) return;
    var room = B - T, dy = r.height >= room ? r.top - T : r.top - T - Math.min((room - r.height) / 3, 120);
    window.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
  }
  function follow(el) { followRect(el.getBoundingClientRect()); }
  function autoOK() { return st.follow && performance.now() - st.hand > 4000; }      /* 손으로 움직인 뒤 4초는 그대로 둔다 */
  function reveal(el) {      /* 접힌 칸(details)은 펴고, 닫힌 칸 안이면 목록의 그 칸을 눌러 연다(발자취) */
    for (var dt = el.closest('details'); dt; dt = dt.parentElement && dt.parentElement.closest('details')) if (!dt.open && !(el.tagName === 'SUMMARY')) dt.open = true;
    var h = el.closest('[hidden]'); if (!h || !tabSec(h)) return;
    var a = tabNav.querySelector('a[href="#' + h.id + '"]'); if (a) a.click();
  }
  function mark_(i) {
    var old = d.querySelector('.wpl-on'); if (old) old.classList.remove('wpl-on');
    var b = blocks[i]; reveal(b.el); b.el.classList.add('wpl-on'); now.textContent = b.label; paintRange(null);
    if (!st.playing && autoOK()) follow(b.el);      /* 읽는 중이면 문장을 따라가는 speak()가 옮긴다 */
  }
  function go(i) { st.i = Math.max(0, Math.min(blocks.length - 1, i)); st.c = 0; mark_(st.i); }

  function speak() {
    var tok = ++st.tok, p = partsOf(st.i);
    if (synth.speaking || synth.pending) halt();
    if (!p.length) { advance(tok); return; }
    var u = new Utter(p[st.c]);
    var lg = blocks[st.i].lang || L; u.lang = TAGS[lg] || TAGS[L]; if (voices[lg]) u.voice = voices[lg]; u.rate = RATES[st.r];
    u.onstart = function () { u.started = st.ok = true; if (tok === st.tok && st.auto) { st.auto = false; paintPlay(); } };
    var t0 = 0;
    u.onend = function () {
      if (tok !== st.tok || !st.playing) return;
      if (!u.started && performance.now() - t0 < 120) { once(tok); return; }      /* 시작도 없이 바로 끝남: 건너뛰지 않고 그 문장을 다시 시킨다 */
      st.cut = 0; advance(tok);
    };
    u.onerror = function (e) {
      if (tok !== st.tok || !st.playing) return;
      if (!e || (e.error !== 'interrupted' && e.error !== 'canceled')) { fail(); return; }
      if (u.skip) { u.skip = false; return; }      /* 다시 시키려고 여기서 멈춘 것 */
      once(tok);      /* 다른 쪽의 멈춤이 이 말을 끊었다 — 그 문장을 다시 읽는다 */
    };
    st.u = u;      /* 붙잡아 두어야 끝 알림(onend)이 사라지지 않는다 */
    var rg = rangeOf(st.i, st.c); paintRange(rg);
    if (autoOK()) { var rr = rg && rg.getBoundingClientRect(); if (rr && rr.height) followRect(rr); else follow(blocks[st.i].el); }      /* 문장이 화면에 그려지지 않으면(줄임표로 잘린 단추 글) 단락으로 */
    var say = function () { if (tok !== st.tok || !st.playing) return; t0 = performance.now(); synth.speak(u); watch(tok, u, 700); };
    if (APPLE && performance.now() - st.stop < 250) setTimeout(say, 250); else say();      /* 사파리 엔진은 멈춘 바로 뒤에 시킨 말에 앞말의 「끝」을 붙인다(문장을 건너뜀) — 잠깐 쉬었다가 시킨다 */
  }
  /* 말하고 있지 않은 쪽은 멈춤을 보내지 않는다 — 떠나는 쪽의 헛된 멈춤이 돌아온 쪽의 말을 끊지 않게 */
  function halt(hard) { try { if (hard || synth.speaking || synth.pending) { st.stop = performance.now(); synth.cancel(); } } catch (e) {} }
  /* 말하지 못한 문장은 잠깐 뒤에 다시 시킨다. 세 번 거듭 안 되면, 읽던 중에는 그 문장만 건너뛰고, 잇달아 안 되면(소리를 꺼 둔 탭처럼 말할 수 없는 곳) 멈추고 알린다
     — 글이 몇 초 만에 끝까지 지나가지 않게 */
  function once(tok) {
    halt();
    if (st.cut++ < 3) setTimeout(function () { if (tok === st.tok && st.playing) speak(); }, 250);
    else if (st.ok) { st.ok = false; st.cut = 0; advance(tok); }
    else fail();
  }
  /* 멈춘 바로 뒤에 다시 말하게 하면 아무 소리도 내지 않는 브라우저가 있다 — 잠깐 뒤에도 시작하지 않았으면 한 번 더, 그래도 안 되면 알린다 */
  function watch(tok, u, ms) {
    setTimeout(function () {
      if (tok !== st.tok || !st.playing || u.started || synth.speaking) return;
      if (!u.retried) { u.retried = u.skip = true; halt(true); synth.speak(u); watch(tok, u, 1500); } else fail();
    }, ms);
  }
  function fail() {
    var soft = st.auto;      /* 저절로 이으려다 막힌 것(누르기 전에는 소리를 막는 브라우저)은 고장이 아니다 — 그 문장에 「이어 듣기」로 서 있는다 */
    st.auto = false; st.playing = false; ++st.tok; halt(true); paintPlay(); if (!soft) now.textContent = T.fail;
  }
  function advance(tok) {
    if (tok !== st.tok) return;
    if (st.c + 1 < partsOf(st.i).length) { st.c++; speak(); return; }
    if (st.i + 1 < blocks.length) { go(st.i + 1); speak(); return; }
    st.playing = false; ++st.tok; paintPlay();      /* 끝까지 읽음: 막대는 남겨 두어 앞으로 돌아갈 수 있게 */
  }
  function openBar() { st.open = true; bar.hidden = false; root.classList.add('wpl-open'); showFab(); measure(); }
  function play(from, auto) {      /* auto: 돌아와 저절로 잇는 때 — 돌아온 화면을 4초는 그대로 둔다 */
    calm(); openBar(); st.follow = true; st.hand = auto ? performance.now() : -1e9; st.auto = !!auto; st.cut = 0; st.ok = false; st.playing = true; paintPlay();
    if (typeof from === 'number') go(from); else mark_(st.i);
    speak();
  }
  function pause() { calm(); st.auto = false; st.playing = false; ++st.tok; halt(); paintPlay(); }
  function close() {
    pause(); st.open = false; bar.hidden = true; root.classList.remove('wpl-open');
    var old = d.querySelector('.wpl-on'); if (old) old.classList.remove('wpl-on'); paintRange(null);
    showFab(); fab.focus({ preventScroll: true });
  }
  function firstVisible() {
    var top = topLimit(), i, r;
    for (i = 0; i < blocks.length; i++) { r = blocks[i].el.getBoundingClientRect(); if (r.height && r.bottom > top + 4) return i; }
    return 0;
  }

  seeCover(); on(window, 'load', seeCover);
  cover.querySelector('.wpl-go').addEventListener('click', function () { play(0); });
  fab.addEventListener('click', function () { play(firstVisible()); });
  bPlay.addEventListener('click', function () { if (st.playing && !st.auto) pause(); else play(); });
  dock.querySelector('.wpl-prev').addEventListener('click', function () { var w = st.playing; st.hand = -1e9; go(st.c > 0 ? st.i : st.i - 1); if (w) speak(); });
  dock.querySelector('.wpl-next').addEventListener('click', function () { var w = st.playing; st.hand = -1e9; if (st.i + 1 < blocks.length) { go(st.i + 1); if (w) speak(); } });
  bRate.addEventListener('click', function () {
    st.r = (st.r + 1) % RATES.length; paintRate(); st.hand = -1e9;
    try { localStorage.setItem('onduru-wpl-rate', String(RATES[st.r])); } catch (e) {}
    if (st.playing) speak();      /* 읽던 문장을 새 빠르기로 다시 */
  });
  dock.querySelector('.wpl-x').addEventListener('click', close);

  /* 읽는 동안 단락을 누르면 거기서부터. 링크 · 단추 · 글 고르기는 그대로 둔다 */
  function tapJump(e) {
    if (!st.open || e.defaultPrevented || e.button) return;
    if (e.target.closest('a,button,input,label,summary,.wpl-cover')) return;
    try { if (String(window.getSelection && getSelection() || '').trim()) return; } catch (x) {}
    for (var el = e.target; el && el !== d.body; el = el.parentElement) if (at.has(el)) { play(at.get(el)); return; }
  }
  scopes.forEach(function (sc) { on(sc, 'click', tapJump); });
  /* 손으로 화면을 움직이면 따라가기를 잠깐 쉰다 — 4초 뒤의 다음 문장부터, 또는 단추를 누르면 곧바로 다시 따라간다 */
  var still = function () { if (st.playing) st.hand = performance.now(); };
  on(window, 'wheel', still, { passive: true }); on(window, 'touchmove', still, { passive: true });
  on(d, 'keydown', function (e) { if (e.key === 'Escape' && st.open) close(); });

  /* 돌아올 때: 읽다가 링크로 다른 쪽에 갔다가 「이전」으로 돌아오면 읽던 문장에서 잇는다. 화면은 떠난 자리 그대로 두고, 4초 뒤부터 문장을 따라간다.
     브라우저가 쪽을 기억해 그대로 되살린 때는 곧바로 잇고, 새로 읽어 온 때는 남겨 둔 자리에서 막대를 열어 잇는다.
     주소줄이 「/」라 새로 읽어 올 때는 첫 화면을 거친다 — 「이전」으로 왔다는 표시(onduru-back)는 첫 화면의 머리 스크립트가 남긴다.
     자리는 방문 기록의 칸마다 따로 남긴다 — 같은 글을 두 번 열었을 때 듣지 않던 쪽이 소리 내지 않게.
     멈춰 둔 채 떠났으면 멈춘 채로 돌아온다. 떠난 지 30분이 넘었으면 저절로 소리 내지 않는다 */
  var here = String(window.ONDURU_AT || location.pathname).split(/[?#]/)[0], left = 0, LONG = 30 * 60000;
  function slot() { var k = ''; try { k = navigation.currentEntry.key || ''; } catch (e) {} return 'onduru-wpl-at:' + (k || here); }
  function calm() { clearTimeout(st.due); st.due = 0; }      /* 저절로 잇기를 기다리던 것을 거둔다 — 그 사이 사람이 누르거나 떠난 때 */
  function later(ms) { calm(); st.due = setTimeout(function () { st.due = 0; if (st.open && !st.playing) play(undefined, true); }, ms); }
  function kept() {      /* 지금 읽는 자리. t: 읽는 중이면 그때, 멈춘 채면 0 */
    return st.open ? { p: here, l: L, i: st.i, c: st.c, t: st.playing || st.due ? Date.now() : 0, y: Math.round(window.pageYOffset || 0), say: blocks[st.i].say.slice(0, 60) } : null;
  }
  function back(k) {      /* 남겨 둔 자리에서 막대를 연다 */
    if (!k || k.p !== here || k.l !== L || !blocks[k.i] || blocks[k.i].say.slice(0, 60) !== k.say) return;
    var moved = false;
    st.i = k.i; st.c = Math.max(0, Math.min(k.c, partsOf(k.i).length - 1));
    function seat() {      /* 읽던 문장을 짚고, 화면은 떠난 자리에 둔다 */
      var r = null, j; if (moved || !st.open || st.playing) return;
      st.hand = performance.now(); mark_(st.i);
      for (j = 0; j <= st.c; j++) r = rangeOf(st.i, j);
      paintRange(r); window.scrollTo(0, k.y);
    }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ty) { on(window, ty, function () { moved = true; }, { passive: true }); });
    openBar(); seat(); setTimeout(seat, 240);      /* 글꼴이 앉고, 주소의 # 자리로 가는 일이 끝난 뒤에 한 번 더 */
    if (k.t && Date.now() - k.t < LONG) later(d.readyState === 'complete' ? 250 : 1450);      /* 쪽이 늦게 다 떠도 오래 기다리지 않는다 */
    if (d.readyState !== 'complete') on(window, 'load', function () { setTimeout(seat, 240); if (st.due) later(250); });
  }
  on(window, 'pagehide', function () {
    var k = kept(); left = k ? k.t : 0;
    try { if (k) sessionStorage.setItem(slot(), JSON.stringify(k)); else sessionStorage.removeItem(slot()); } catch (e) {}
    pause();      /* 단추도 멈춘 모습으로 */
  });
  on(window, 'pageshow', function (e) {
    var t = left, r, w = frame && frame.contentWindow; left = 0; if (!e.persisted) return;
    if (w && w.speechSynthesis !== synth) { synth = w.speechSynthesis; Utter = w.SpeechSynthesisUtterance; if (synth.addEventListener) on(synth, 'voiceschanged', pickVoice); pickVoice(); }
    try { r = RATES.indexOf(parseFloat(localStorage.getItem('onduru-wpl-rate'))); if (r >= 0 && r !== st.r) { st.r = r; paintRate(); } } catch (x) {}      /* 저쪽에서 바꾼 빠르기 */
    if (t && st.open && Date.now() - t < LONG) later(200);      /* 떠나는 쪽의 멈춤이 먼저 지나가게 */
  });
  (function () {
    var k = null, came = false;
    try {
      var n = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null, b = (sessionStorage.getItem('onduru-back') || '').split(' ');
      sessionStorage.removeItem('onduru-back');
      came = (Math.abs(Date.now() - Number(b[0])) < 20000 && String(b[1] || '').split(/[?#]/)[0] === here) || (!!n && n.type === 'back_forward');
      k = JSON.parse(sessionStorage.getItem(slot()) || 'null'); sessionStorage.removeItem(slot());
    } catch (e) {}
    if (came) back(k);
  })();
  return {
    destroy: function () {      /* 언어를 바꾼 때: 읽기를 멈추고 붙인 것을 모두 거둔다 */
      st.playing = false; ++st.tok; calm(); st.open = false; halt();
      offs.forEach(function (f) { f(); }); if (ro) ro.disconnect();
      var o = d.querySelector('.wpl-on'); if (o) o.classList.remove('wpl-on'); paintRange(null);
      root.classList.remove('wpl-open'); cover.remove(); dock.remove();
    }
  };
  }
  function boot() { if (inst) inst.destroy(); inst = start(pickMain()); }
  boot();
  if (d.querySelectorAll('main').length > 1 && window.MutationObserver) new MutationObserver(function () { setTimeout(boot, 0); }).observe(root, { attributes: true, attributeFilter: ['data-lang'] });
})();
