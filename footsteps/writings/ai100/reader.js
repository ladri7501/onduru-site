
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
  function pickMain() {      
    var ms = d.querySelectorAll('main'), i;
    for (i = 0; i < ms.length; i++) if (getComputedStyle(ms[i]).display !== 'none') return ms[i];
    return ms[0] || null;
  }
  function start(main) {
  if (!main) return null;
  var offs = [];
  function on(t, ty, fn, o) { if (!t || !t.addEventListener) return; t.addEventListener(ty, fn, o); offs.push(function () { try { if (t.removeEventListener) t.removeEventListener(ty, fn, o); } catch (e) {} }); }
  var L = (main.getAttribute('lang') || root.getAttribute('lang') || 'ko').slice(0, 2).toLowerCase();
  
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

  
  var cover = d.createElement('p'); cover.className = 'wpl-cover';
  var dl = main.querySelector('.wp-dl'), ph = main.querySelector('.page-head') || main.querySelector('header.lead'), after = main.querySelector('[data-listen-after]');
  if (after && after.parentNode) after.parentNode.insertBefore(cover, after.nextSibling);
  else if (dl && dl.parentNode) dl.parentNode.insertBefore(cover, dl.nextSibling);
  else if(ph)ph.appendChild(cover);
  else if (scopes[0] !== main) scopes[0].appendChild(cover);
  else main.insertBefore(cover, main.firstChild);
  if (!synth || !Utter) { cover.innerHTML = '<button type="button" class="wpl-go" disabled aria-describedby="listen-na">' + ICON.spk + '<span></span></button><span id="listen-na" class="wpl-hint"></span>'; cover.querySelector('.wpl-go span').textContent = T.start;cover.querySelector('.wpl-hint').textContent = T.none + ' ' + ({ ko:'Safari 또는 Chrome에서 이 파일을 열어 보세요.', en:'Try opening this file in Safari or Chrome.', es:'Prueba a abrir este archivo en Safari o Chrome.' })[L]; return { destroy: function () { cover.remove(); } }; }
  cover.innerHTML = '<button type="button" class="wpl-go">' + ICON.spk + '<span></span></button><span class="wpl-hint"></span>';
  cover.querySelector('.wpl-go span').textContent = T.start;
  var hint = cover.querySelector('.wpl-hint'); hint.textContent = T.hint;

  
  var SKIP = 'nav,svg,button,script,style,noscript,template,select,textarea,input,.ctl,.capnow,.more,.index-tail,.wpl-cover,[aria-hidden="true"],' +
             '.wp-brand,.wp-edition,.wp-tag,.wp-by,.wp-rights,.wp-note,.wp-dl,.wp-toref,.wp-src-go,' +
             'details,.running,.source-note,.read-status,.ed-brand,.edition-note,.extra-link,.other-eds';
  var CAND = 'h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,blockquote,tr,caption', HEAD = /^H[1-5]$/;
  var PARTS = 'h1,h2,h3,h4,h5,h6,p,div,dt,dd,figcaption,cite,tr,td,th,caption,blockquote';
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
  function mark(s) {
    s = (s || '').trim(); var i = CIRC.indexOf(s);
    if (i >= 0) return L === 'ko' ? (i + 1) + '항. ' : (i + 1) + '. ';
    return s ? s + ' ' : '';
  }
  var UPTO = { ko: '$1에서 $2', en: '$1 to $2', es: '$1 a $2' }[L];
  function speech(s) {      
    s = s.replace(/(\d[년월일]?)\s*[–—~]\s*(\d)/g, UPTO);                                 
    if (L !== 'ko') s = s.replace(/([A-Za-zÀ-ÿ0-9])–([A-Za-zÀ-ÿ0-9])/g, UPTO);            
    return s.replace(/\s*[·•]\s*/g, ', ').replace(/\s*[→←⇒↗↘]\s*/g, ', ').replace(/\s+×\s+/g, ', ').replace(/\s*[—–]\s*/g, ', ')
            .replace(/[「」『』]/g, '').replace(/(,\s*){2,}/g, ', ').replace(/\s+/g, ' ').trim();
  }
  var tabNav = d.querySelector('nav.index[data-tabs]');
  function tabSec(h) { return !!(tabNav && h.id && tabNav.querySelector('a[href="#' + h.id + '"]')); }
  function usable(el) {
    if (el.closest(SKIP)) return false;
    var h = el.closest('[hidden]'); if (h && !tabSec(h)) return false;      
    var cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  function textOf(el) {
    var all = el.querySelectorAll('*'), marked = [], n, i, m, head = '', ds;
    for (i = 0; i < all.length; i++) {      
      ds = getComputedStyle(all[i]).display;
      if (ds && ds !== 'inline' && ds !== 'contents' && ds !== 'none') { all[i].setAttribute('data-wpl-b', ''); marked.push(all[i]); }
    }
    var c = el.cloneNode(true);
    [].forEach.call(c.querySelectorAll('button.ref-word'), function (b) {
      [].forEach.call(b.querySelectorAll('sup'), function (x) { x.parentNode.removeChild(x); });
      b.parentNode.replaceChild(d.createTextNode(b.textContent), b);
    });
    [].forEach.call(c.querySelectorAll('br'), function (b) { b.parentNode.replaceChild(d.createTextNode(' '), b); });
    for (i = 0; i < marked.length; i++) marked[i].removeAttribute('data-wpl-b');
    if (el.tagName === 'LI') { n = c.querySelectorAll('ol,ul'); for (i = 0; i < n.length; i++) n[i].parentNode.removeChild(n[i]); }      
    m = c.querySelector('.wp-m');
    if (m && el.tagName === 'LI') { head = mark(m.textContent); m.parentNode.removeChild(m); }
    n = c.querySelectorAll(SKIP + ',.wp-s'); for (i = 0; i < n.length; i++) if (n[i].parentNode) n[i].parentNode.removeChild(n[i]);
    n = c.querySelectorAll(PARTS + ',[data-wpl-b]'); for (i = 0; i < n.length; i++) n[i].appendChild(d.createTextNode('\u0001'));      
    var t = c.textContent.replace(/\s+/g, ' ').replace(/^[\s\u0001]+|[\s\u0001]+$/g, '');
    t = t.replace(/([.!?。？！:;,…])?\s*\u0001[\s\u0001]*/g, function (x, p) { return p ? p + ' ' : '. '; });
    if (!head) { m = /^([①-⑮])\s*/.exec(t); if (m) { head = mark(m[1]); t = t.slice(m[0].length); } }      /* 조문 문단 맨 앞의 항 번호(①)는 「1항.」으로 읽는다 */
    return { head: head, text: t.trim() };
  }
  function langOf(el, text) {      
    var own = ((el.closest('[lang]') || root).getAttribute('lang') || L).slice(0, 2).toLowerCase(), xs = el.querySelectorAll('[lang]'), i;
    for (i = 0; i < xs.length; i++) if (xs[i].textContent.replace(/\s+/g, ' ').trim() === text) return xs[i].getAttribute('lang').slice(0, 2).toLowerCase();
    return TAGS[own] ? own : L;
  }
  var picked = [];
  qa(CAND).forEach(function (el) {
    if (!usable(el)) return;
    var up = el.parentElement && el.parentElement.closest(CAND);
    if (up && inScope(up) && !(el.tagName === 'LI' && up.tagName === 'LI')) return;      
    picked.push(el);
  });
  qa('button').forEach(function (el) {      
    if (el.children.length < 2 || el.textContent.replace(/\s+/g, ' ').trim().length < 20 || (el.parentElement && el.parentElement.closest(SKIP))) return;      
    var h = el.closest('[hidden]'); if (h && !tabSec(h)) return;
    if (getComputedStyle(el).display !== 'none') picked.push(el);
  });
  qa('div, header > span').forEach(function (el) {      
    if (!usable(el) || el.closest(CAND) || el.querySelector(CAND + ',div,figure,svg')) return;
    if (el.textContent.trim()) picked.push(el);
  });
  picked.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
  var blocks = [], at = new Map(), part = '', sub = '';
  picked.forEach(function (el) {
    var got = textOf(el), raw = got.text;
    if (!raw || !/[\p{L}\p{N}]/u.test(raw)) return;
    var links = el.querySelectorAll('a'), rest = raw;      
    if (links.length >= 2) { [].forEach.call(links, function (a) { rest = rest.split(a.textContent.replace(/\s+/g, ' ').trim()).join(''); }); if (!/[\p{L}\p{N}]/u.test(rest)) return; }
    var label;
    if (el.tagName === 'H1' || el.tagName === 'H2') { part = raw; sub = ''; label = raw; }
    else if (HEAD.test(el.tagName)) { sub = raw; label = raw; }
    else { var hh = el.querySelector('h3,h4,h5'); label = hh ? hh.textContent.replace(/\s+/g, ' ').trim() : (sub || part); }
    at.set(el, blocks.length);
    blocks.push({ el: el, head: got.head, say: speech(raw), label: label, lang: langOf(el, raw) });
  });
  if (!blocks.length) return { destroy: function () { cover.remove(); } };

  
  function chunks(s) {
    var parts = s.replace(/([.!?。？！]["'”’)\]]?)\s+/g, '$1\u0001').split('\u0001'), out = [], cur = '';
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      while (p.length > 240) {
        var cut = p.lastIndexOf(', ', 200); if (cut < 60) cut = p.lastIndexOf(' ', 200); if (cut < 60) cut = 200;
        if (cur) { out.push(cur); cur = ''; }
        out.push(p.slice(0, cut + 1).trim()); p = p.slice(cut + 1).trim();
      }
      if (cur.length > 24) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p;      
    });
    if (cur) out.push(cur);
    return out;
  }
  var cache = {};
  function partsOf(i) {      
    if (!cache[i]) { var c = chunks(blocks[i].say); if (c.length && blocks[i].head) c[0] = blocks[i].head + c[0]; cache[i] = c; }
    return cache[i];
  }

  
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
        x = p.closest(EXCL); if (x && x !== el && el.contains(x) && !(x.matches('button.ref-word') && !p.closest('sup'))) continue;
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

  
  var FX = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox)(?=$|[\s(])/i,
      FX_ID = /\.voice\.(albert|badnews|bahh|bells|boing|bubbles|cellos|deranged|goodnews|hysterical|organ|princess|trinoids|whisper|zarvox)$/i,
      OLD = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|fred|junior|kathy|ralph)(?=$|[\s(])/i,
      OLD_ID = /eloquence|\.voice\.(fred|junior|kathy|ralph)$/i,
      FIRST = [/^samantha(?=$|[\s(])/i, /\bzira\b/i, /\b(aria|jenny)\b/i];
  function tagOf(v) { return (v.lang || '').toLowerCase().replace('_', '-'); }
  function grade(v, plain) {      
    var n = v.name || '', id = v.voiceURI || '', p = FIRST.length, i;
    for (i = 0; i < FIRST.length; i++) if (FIRST[i].test(n)) { p = i; break; }
    return [FX.test(n) || FX_ID.test(id) ? 1 : 0, v.localService === false ? 1 : 0, plain || v.default ? 0 : 1, p,
            OLD.test(n) || OLD_ID.test(id) ? 1 : 0, tagOf(v) === TAGS.en.toLowerCase() ? 0 : 1];
  }
  var voices = {};
  function notice() {      
    var v = voices[L], seen = {}, far = [];
    if (!v) return T.novoice;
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
    var vs=[];try {vs = synth.getVoices() || []} catch(e){}
    Object.keys(TAGS).forEach(function (k) {
      var m = vs.filter(function (v) { return tagOf(v).indexOf(k) === 0; }), best = null, bg = null, plain;
      if (k !== 'en') {      
        voices[k] = m.filter(function (v) { return v.default; })[0] || m.filter(function (v) { return v.localService; })[0] || m[0] || null;
        return;
      }
      plain = !m.some(function (v) { return v.default; }) || m.every(function (v) { return v.default; });      
      m.forEach(function (v) {
        var g = grade(v, plain), i = 0;
        if (bg) { while (i < g.length && g[i] === bg[i]) i++; if (i === g.length || g[i] > bg[i]) return; }
        best = v; bg = g;
      });
      voices[k] = best;
    });
    hint.textContent = vs.length ? notice() : ({ko:'브라우저에서 음성 목록을 아직 불러오지 못했습니다. 재생 시 브라우저의 기본 음성을 사용합니다.', en:'The voice list is unavailable. Playback will use the browser’s default voice.', es:'La lista de voces no está disponible. Se usará la voz predeterminada del navegador.'})[L];
    hint.toggleAttribute('data-local',hint.textContent===T.hint);cover.querySelector('.wpl-go').title=hint.textContent;
  }
  pickVoice();
  if (synth.addEventListener) on(synth, 'voiceschanged', pickVoice); else synth.onvoiceschanged = pickVoice;

  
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

  
  function measure() {
    var fs = d.querySelectorAll('.site-foot'), h = 0, i;
    for (i = 0; i < fs.length; i++) if (fs[i].offsetHeight) { h = fs[i].getBoundingClientRect().height; break; }
    root.style.setProperty('--wpl-foot', Math.round(h) + 'px');
  }
  measure(); on(window, 'resize', measure); on(window, 'load', measure); on(window, 'onduru:head', measure);
  var ro = null; if (window.ResizeObserver) { var f0 = d.querySelector('.site-foot'); if (f0) { ro = new ResizeObserver(measure); ro.observe(f0); } }

  
  
  var coverSeen = false, raf = 0;
  function seeCover() {
    raf = 0; var r = (cover.querySelector('button')||cover).getBoundingClientRect();
    coverSeen = r.height > 0 && r.bottom > topLimit() + 8 && r.top < bottomLimit(); showFab();
  }
  function showFab() { fab.hidden = st.open || coverSeen; }
  on(window, 'scroll', function () { if (!raf) raf = requestAnimationFrame(seeCover); }, { passive: true });
  on(window, 'resize', function () { if (!raf) raf = requestAnimationFrame(seeCover); });

  function headH() { return parseFloat(getComputedStyle(root).getPropertyValue('--head-h')) || 0; }
  function topLimit() {      
    var top = headH() + 8, band = d.querySelector('nav.index'), r;
    if (band) { r = band.getBoundingClientRect(); if (r.top <= top + 2 && r.bottom > top && r.height < innerHeight * 0.3) top = r.bottom + 8; }
    return top;
  }
  function bottomLimit() { return innerHeight - ((bar.hidden ? 0 : bar.offsetHeight) + (parseFloat(getComputedStyle(root).getPropertyValue('--wpl-foot')) || 0) + 20); }
  
  function followRect(r) {
    var T = topLimit(), B = bottomLimit();
    if (!r || !r.height || (r.top >= T && r.bottom <= B)) return;
    var room = B - T, dy = r.height >= room ? r.top - T : r.top - T - Math.min((room - r.height) / 3, 120);
    window.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
  }
  function box(el) { var sc = el.closest('.page-text'); return sc && sc.scrollHeight > sc.clientHeight + 1 ? sc : null; }
  function inBox(el, rect) {      /* 따로 구르는 칸(원문 텍스트) 안: 읽는 문장이 칸 밖으로 나가면 칸 위쪽 가까이로 올린다 */
    var sc = box(el), r, b, pad = 14; if (!sc) return null;
    r = rect(); b = sc.getBoundingClientRect(); if (!r || !r.height) return sc;
    if (r.top < b.top + pad || r.bottom > b.bottom - pad) sc.scrollTop += r.top - b.top - (r.height >= b.height - 2 * pad ? pad : Math.min((b.height - r.height) / 3, 120));
    return sc;
  }
  function boxShown(sc) {      /* 그 칸이 화면에 다 들어오는 크기면 칸째로 보이게 한다. 칸이 더 크면 false — 문장을 따라간다 */
    var T = topLimit(), B = bottomLimit(), b = sc.getBoundingClientRect(), dy;
    if (b.height > B - T) return false;
    dy = b.top < T ? b.top - T : b.bottom > B ? Math.min(b.bottom - B, b.top - T) : 0;
    if (dy) window.scrollBy({ top: dy, behavior: reduce ? 'auto' : 'smooth' });
    return true;
  }
  function follow(el) { var sc = inBox(el, function () { return el.getBoundingClientRect(); }); if (!sc || !boxShown(sc)) followRect(el.getBoundingClientRect()); }
  function autoOK() { return st.follow && performance.now() - st.hand > 4000; }      
  function reveal(el) {      
    for (var dt = el.closest('details'); dt; dt = dt.parentElement && dt.parentElement.closest('details')) if (!dt.open && !(el.tagName === 'SUMMARY')) dt.open = true;
    var h = el.closest('[hidden]'); if (!h || !tabSec(h)) return;
    var a = tabNav.querySelector('a[href="#' + h.id + '"]'); if (a) a.click();
  }
  function mark_(i) {
    var old = d.querySelector('.wpl-on'); if (old) old.classList.remove('wpl-on');
    var b = blocks[i]; reveal(b.el); b.el.classList.add('wpl-on'); now.textContent = b.label; paintRange(null);
    if (!st.playing && autoOK()) follow(b.el);      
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
    st.u = u;      
    var rg = rangeOf(st.i, st.c); paintRange(rg);
    if (autoOK()) {
      var sc = rg ? inBox(blocks[st.i].el, function () { return rg.getBoundingClientRect(); }) : null;
      var rr = rg && rg.getBoundingClientRect();
      if (sc && rr && rr.height && boxShown(sc)) { /* 칸째로 맞췄다 */ } else if (rr && rr.height) followRect(rr); else follow(blocks[st.i].el);
    }
    var say = function () { if (tok !== st.tok || !st.playing) return; t0 = performance.now(); try { synth.speak(u); } catch(e){fail();return} watch(tok, u, 1100); };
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
  function watch(tok, u, ms) {
    setTimeout(function () {
      if (tok !== st.tok || !st.playing || u.started || synth.speaking) return;
      if (!u.retried) { u.retried = u.skip = true; try{halt(true); synth.speak(u); watch(tok,u,3200)}catch(e){fail()} } else fail();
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
    st.playing = false; ++st.tok; paintPlay();      
  }
  function openBar() { st.open = true; bar.hidden = false; root.classList.add('wpl-open'); showFab(); measure(); }
  function play(from, auto) {      /* auto: 돌아와 저절로 잇는 때 — 돌아온 화면을 4초는 그대로 둔다 */
    calm(); pickVoice();
    openBar(); st.follow = true; st.hand = auto ? performance.now() : -1e9; st.auto = !!auto; st.cut = 0; st.ok = false; st.playing = true; paintPlay();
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
    var top = topLimit(), i, r, sc, lim;
    for (i = 0; i < blocks.length; i++) {
      r = blocks[i].el.getBoundingClientRect(); sc = box(blocks[i].el); lim = sc ? Math.max(top, sc.getBoundingClientRect().top) : top;
      if (r.height && r.bottom > lim + 4) return i;
    }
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
    if (st.playing) speak();      
  });
  dock.querySelector('.wpl-x').addEventListener('click', close);

  
  function tapJump(e) {
    if (!st.open || e.defaultPrevented || e.button) return;
    if (e.target.closest('a,button,input,label,summary,.wpl-cover')) return;
    try { if (String(window.getSelection && getSelection() || '').trim()) return; } catch (x) {}
    for (var el = e.target; el && el !== d.body; el = el.parentElement) if (at.has(el)) { play(at.get(el)); return; }
  }
  scopes.forEach(function (sc) { on(sc, 'click', tapJump); });
  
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
      paintRange(r); inBox(blocks[st.i].el, function () { var q = r && r.getBoundingClientRect(); return q && q.height ? q : blocks[st.i].el.getBoundingClientRect(); });      /* 따로 구르는 칸(원문) 안이면 그 칸도 맞춘다 */
      window.scrollTo(0, k.y);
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
    kept: kept, back: back,
    destroy: function () {      
      st.playing = false; ++st.tok; calm(); st.open = false; halt();
      offs.forEach(function (f) { f(); }); if (ro) ro.disconnect();
      var o = d.querySelector('.wpl-on'); if (o) o.classList.remove('wpl-on'); paintRange(null);
      root.classList.remove('wpl-open'); cover.remove(); dock.remove();
    }
  };
  }

window.startAnalysis=start;
})();
;(function(){

 'use strict'
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const R=JSON.parse($('#content').textContent)
 $('#content').remove()
 const root=document.documentElement
 const initial=document.documentElement.lang
 let lang=['en','es'].includes(initial)?initial:'ko'
 let d=R.doc[lang],u=R.labels[lang],isKo=lang==='ko',docName=k=>k==='a'?'AI100':'ONDURU'
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const num=x=>String(x).padStart(2,'0')
 const page=n=>isKo?n+u.page:u.page+n
 let cc='https://creativecommons.org/licenses/by-nd/4.0/'+(lang==='en'?'':'deed.'+lang)
 const official=(url,msg)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(msg)} ↗</a>`
 const ico=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+({prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',open:'M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5',plus:'M5 12h14M12 5v14',minus:'M5 12h14'})[key]+'"/></svg>'
 const btn=(cmd,title,inner,attr='')=>`<button type="button" data-action="${cmd}" title="${esc(title)}" aria-label="${esc(title)}" ${attr}>${inner}</button>`
 const ref=n=>`<sup class="wp-note"><a class="fn" href="#n${n}" aria-label="${u.n} ${n}">[${n}]</a></sup>`
 const target=(i,v,a,o)=>`#s${i}/${v}/${a}/${o}`
 let pane="a",state,activeZoom=null,scale=1,slot=null,back=null,guide=true
 const closeMark='<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'
 const modal=$('#viewer')

 /* 주소창: 사이트의 다른 쪽처럼 늘 「/」만 보인다(On 2026-12-22). 읽던 자리(절 · 쪽 · 언어)는 route 에 두고
    history.state.onduruPath 와 window.ONDURU_AT 에 적는다 — 새로 고침 · 뒤로 가기는 첫 화면(/index.html)의 스크립트가 그 자리로 되돌린다.
    주소를 감춘 뒤에도 그림(ai100/…)과 절 링크(#s1 …)가 이 쪽을 가리키도록 <base>를 둔다(새 탭으로 열기 · 링크 복사). */
 const PATH=location.pathname+location.search
 let route=location.hash,masked=false
 function record(push){
   const at=PATH+route
   window.ONDURU_AT=at
   if(PATH==='/'||!history.replaceState)return false
   try{history[push?'pushState':'replaceState']({onduruPath:at},'','/')}catch{return false}
   if(!masked){
     masked=true
     const b=document.createElement('base');b.href=PATH;document.head.prepend(b)
   }
   return true
 }
 root.lang=lang
 $('#frame').innerHTML=d.skip+d.head+`<div class="shell has-index">${d.nav}<main id="main" lang="${lang}" tabindex="-1"><article class="letter research ai100" aria-labelledby="title">${storyHead()}<div id="read"></div></article><div id="further"></div></main></div>`+d.foot
 const wrap=$('#frame');wrap.replaceWith(...wrap.childNodes)
 function decode(h){
   h=h.replace(/~(ko|en|es)$/,'')
   pane=/^#s[1-7]\/p\/\d+\/\d+\/([aow])$/.exec(h)?.[1]||'both'
   if(pane!=='both')h=h.slice(0,-2)
   if(pane!=='a')pane=pane==='both'?'a':'w'
   const m=/^#s([0-9])(?:\/([pc])\/(\d+)\/(\d+))?(?:\/n([1-8]))?$/.exec(h)||[]
   const i=m[1]===undefined?0:+m[1],v=m[2]==='p'?'p':'c',j=i-1
   const set=R.keys[j],choose=(k,n,ix)=>set?.[k].some(t=>t.n===+n)?+n:R.defaults[j]?.[ix]
   return {i,j,v,a:choose('a',m[3],0),o:choose('o',m[4],1),n:m[5]?+m[5]:0}
 }
 const here=()=>R.keys[state.j]?target(state.i,state.v,state.a,state.o)+(pane!=='both'&&state.v==='p'?'/'+pane:''):'#s'+state.i+(state.n?'/n'+state.n:'')
 function controls(k,large=false){
   const arr=R.keys[state.j][k],at=arr.findIndex(t=>t.n===state[k]),who=docName(k)
   const options=arr.map(({n})=>`<option value="${n}"${n===state[k]?' selected':''}>${page(n)}</option>`).join('')
   const bt=(act,title,icon,dis)=>btn(act,who+' · '+title,ico(icon),`data-book="${k}"${dis?' disabled':''}${act==='open'?' class="open-icon"':''}`)
   return `<div class="ctrl">${bt('prev',u.prev,'prev',at===0)}<select data-book="${k}" aria-label="${who} · ${u.picks}"${arr.length===1?' disabled':''}>${options}</select>${bt('next',u.next,'next',at===arr.length-1)}${large?'':bt('open',u.zoom,'open')}</div>`
 }


 const C=R.cit
 const info=()=>C.facts[lang]
 const range=ps=>page(ps.length===1?ps[0]:ps[0]+'–'+ps.at(-1))
 function clauseName(id){
   const [v,a,p]=id.split('.'),x=info()
   if(!a)return id.startsWith('v')?x.heading[+id[1]-1]:id
   return x.heading[+v-1]+' '+(isKo?'제'+a.replace('b','')+'조'+(a.includes('b')?'의2':'')+(p?'제'+p+'항':''):'Art. '+a.replace('b',lang==='es'?' bis':'–2')+(p?'('+p+')':''))
 }
 function activation(kind,id,inside,title,cls='ref-call'){
   return `<button type="button" class="${cls}" data-action="citation" data-kind="${kind}" data-ref="${esc(id)}" aria-haspopup="dialog" aria-label="${esc(title||inside)}">${inside}</button>`
 }
 function annotate(source,part,t){
   const hits=C.anchors[source+'.'+part]?.[lang]
   if(!hits)return esc(t)
   let out='',ix=0
   for(const [pos,word,num] of hits){
     const code=C.perView[source][num-1]
     out+=esc(t.slice(ix,pos))+activation('clause',source+':'+num,esc(word)+`<sup>§${num}</sup>`,clauseName(code)+' · '+info().cl,'ref-word')
     ix=pos+word.length
   }
   return out+esc(t.slice(ix))
 }
 function clauseExplanation(source,num){
   const x=info(),pub=source[0]==='w',id=C.perView[source][num-1],m=C.db[id]
   const usePublic=pub&&m.web
   const body=usePublic?m.web[lang]:''
   const bodyLang=usePublic||m.refs?lang:'ko'
   const caption=pub?u.ed+' · '+x.pub:x.internal+' v1.91 r2 · '+range(m.pages)
   const sourceTitle=pub?u.ed:page(+source.slice(1))+' · v1.91 r2'
   const heading=`§${num} &nbsp; ${esc(clauseName(id))}`
   let place=''
   if(pub&&m.target)place=official(wpURL(lang,m.target),x.publishedWeb)
   if(!pub&&m.web&&m.target)place=official(wpURL(lang,m.target),x.publishedWeb)
   const other=!isKo&&m.refs&&!pub?`<details><summary>${x.original}</summary><p lang="ko" translate="no">${esc(m.raw)}</p></details>`:''
   return [heading,`<p class="ref-tag">${sourceTitle} &nbsp; / &nbsp; ${x.only}</p><p class="ref-explain">${esc(m.summary[lang])}</p><h4>${esc(caption)}${isKo&&m.title?' · '+esc(m.title):''}</h4>${body?`<blockquote lang="${bodyLang}" translate="no">${esc(body)}</blockquote>`:''}${other}${place?`<div class="ref-hrefs">${place}</div>`:""}`]
 }
 function collection(source){
   const group=C.perView[source],x=info()
   if(!group?.length)return ''
   const pub=source[0]==='w',name=pub?u.ed:page(+source.slice(1)),is38=source==='o38'||source==='w2'
   return `<section class="xref-set"><h3>${name} &ensp;·&ensp; ${is38?x.four:x.cl}</h3><p class="hint-ref">${x.cross}</p><div class="xref-list">${group.map((code,j)=>{
     const m=C.db[code],name=clauseName(code)
     return activation('clause',source+':'+(j+1),`<span class="ref-index-no">§${j+1}</span><span class="ref-txt">${esc(name)}${isKo&&m.title?' · '+esc(m.title):''}${is38?`<small>${esc(x.brief[j])}</small>`:""}</span><span class="ref-page">${pub?'':range(m.pages)} ›</span>`,name+' · '+x.cl,'xref-row')
   }).join('')}</div></section>`
 }
 function pageIndex(){
   const src='w'+state.i
   return `<div id="cross-page">${src?collection(src):''}</div>`
 }
 function researchButton(n){
   const label=info().part+' ['+n+']'
   return activation('study',n,label,label+' · '+info().see)
 }
 function originButton(n){
   return activation('ai',n,'AI100 ['+n+']','AI100 · '+info().origNote+' '+n)
 }
 function studyBody(n){
   const obj=C.research[n],x=info()
   const urls=[]
   if(obj.doi)urls.push(official('https://doi.org/'+obj.doi,'DOI '+obj.doi))
   if(obj.arxiv)urls.push(official('https://arxiv.org/abs/'+obj.arxiv,'arXiv '+obj.arxiv))
   if(obj.link)urls.push(official(obj.link,x.link))
   for(const link of obj.bib.match(/https:\/\/[^\s]+/g)||[])if(!link.includes("doi.org/")&&!link.includes("arxiv.org/")&&link!==obj.link)urls.push(official(link,x.link))
   const body=`<p class="ref-tag">ONDURU · v1.91 r2 · ${x.part} ${obj.entries.map(t=>page(t.p)).join(' / ')} · ${x.bib} ${page(obj.page)}</p>
   <p lang="${n===26?'ko':'en'}" class="bibliogr" translate="no">${esc(obj.bib)}</p>
   <div class="ref-hrefs">${urls.join(' ')}</div>
   ${n===26?`<p class="ref-tag">${x.scope}</p>`:""}${n===11?`<p>${x.uni} · ${originButton(69)}</p>`:''}`
   return [x.part+' · '+x.bib+' ['+n+']',body]
 }
 function aiBody(n){
   const id=C.origin[n],num=+id.slice(1),x=info(),arr=R.full[id]
   const note=l=>arr[l].find(s=>s.startsWith('['+n+']'))
   return ['AI100 · '+page(num)+' ['+n+']',`<p class="bibliogr" lang="en" translate="no">${textLinks(note("en"),[])}</p><div class="ref-hrefs">${official(R.pdf+'#page='+num,u.original+' · '+page(num))}</div>${n===69?`<p>${x.uni} · ${researchButton(11)}</p>`:''}`]
 }
 function evidenceText(s){
   return s.split(/(\[A?\d+\]|\{\d+\})/g).map(t=>{
     if(t.startsWith('[A'))return originButton(+t.slice(2,-1))
     if(t.startsWith('['))return researchButton(+t.slice(1,-1))
     if(t.startsWith('{')){
       const i=+t.slice(1,-1),z=C.worksByPage[i]
       return official(z.url,sourceName(i,z))
     }
     return esc(t)
   }).join('')
 }
 function issueSources(){
   const x=info(),j=state.j,p=C.topics[lang][j].split('||')
   const h=j===1?x.uni:x.lit
   return `<section class="study-notes"><h3>${h}</h3>${j===1?`<p class="study-work" lang="en">${official("https://arxiv.org/abs/"+C.research[11].arxiv,"Hammond et al. (2025) · Multi-Agent Risks from Advanced AI")}</p>`:""}<p>${evidenceText(p[0])}</p>
   ${j===1?`<details><summary>${x.topicNote} · 19 / 21 / 201</summary>${p.slice(1).map(t=>`<p>${evidenceText(t)}</p>`).join('')}<h4>${x.case} · ${page(210)}</h4><p>${x.caseText}</p></details>`:''}
   <div class="study-nav">${activation('archive','0',x.work,x.work)}<a href="#s9">${x.open} →</a></div></section>`
 }
 function sourceName(i,v){
   return (lang!=='ko'?({1:'Administrative Procedures Act · Art. 21',2:'Plain-language drafting guide',3:'Legislative drafting and review',13:'Personal Information Protection Act · Art. 37-2',14:'AI Basic Act'}[i]):null)||v.name
 }
 function historyNotes(){
   return '<p>'+esc(info().archlead)+'</p><p>'+esc(info().xtra)+'</p>'
 }
 function sourceDirectory(){
   const x=info()
   return `<section class="source-directory"><h3>${x.arch}</h3>${historyNotes()}
    <details><summary>${x.all}</summary><p>${x.reason}</p>${Object.values(C.research).map(it=>`<div class="ref-entry">${researchButton(it.n)}<span lang="${it.n===26?'ko':'en'}" translate="no">${esc(it.bib)}</span><small>${x.when} ${it.entries.map(q=>page(q.p)).join(' · ')} &nbsp; / &nbsp; ${x.bib} ${page(it.page)}</small></div>`).join('')}</details>
    <details><summary>${x.intro}</summary><p>${x.refs}</p>${C.worksByPage.map((q,i)=>`<p class="url-ref">${page(q.n)} &ensp;${official(q.url,sourceName(i,q))}</p>`).join('')}</details>
    <p>${x.scope}</p></section>`
 }

 function referenceNotes(){
   const [start,end]=d.notes.split('ref-pages">')
   const markup=start.replace(/(<li id="n([2-8])">[\s\S]*?)(<\/li>)/g,(_,head,n,tail)=>{
    const j=+n-2,x=info()
    return head+`<div class="study-nav">${activation('evidence',j,x.lit,x.lit)}${j===1?activation('per-page','w2',x.cl):''}</div>`+tail
   })
   return markup+'ref-pages">'+end.replace(/\[(\d+)\]/g,(_,n)=>activation('ai',n,'['+n+']','AI100 · '+info().origNote+' '+n))
 }
 function evidenceBody(j){
   const x=info(),p=C.topics[lang][j].split('||')
   const extra=j===1?`<p>${official("https://arxiv.org/abs/"+C.research[11].arxiv,"Hammond et al. (2025) · Multi-Agent Risks from Advanced AI")}</p><p>${x.caseText}</p>`:""
   return [esc(d.labels[j+1])+' · '+x.lit,p.map(t=>`<p>${evidenceText(t)}</p>`).join('')+extra]
 }
 let refStack=[]

 function showCitation(b,previous=false){
   const panel=$('#citation'),{kind,ref:id}=b.dataset,x=info()
   let data
   if(kind==='clause'){const [key,num]=id.split(':');data=clauseExplanation(key,+num)}
   else if(kind==='ai')data=aiBody(+id)
   else if(kind==='study')data=studyBody(+id)
   else if(kind==='evidence')data=evidenceBody(+id)
   else if(kind==='archive')data=[x.work,historyNotes()]
   else if(kind==='per-page')data=[x.cl,collection(id)]
   else return
   const [heading,content]=data
   if(!panel.open)refStack=[]
   if(!previous)refStack.push({kind,ref:id})
   panel.lang=lang
   panel.innerHTML=`<div class="note-head">${refStack.length>1?`<button type="button" data-action="previous-note" aria-label="${x.prev}">←</button>`:""}<h3 id="cite-heading" tabindex="-1" autofocus>${heading}</h3>${btn('dismiss-note',x.back,closeMark,'class="x-close"')}</div><div class="note-scroll" tabindex="0">${content}</div>`
   if(!panel.open)panel.showModal()
   panel.querySelector('.note-scroll').scrollTop=0
   panel.querySelector('#cite-heading').focus({preventScroll:true})
 }

 function sheet(k,large=false){
   const n=state[k],id=k+n,en=k==='a',detail=R.sheets[id]
   const mark=R.keys[state.j].a.find(it=>it.n===n).markers
   const alt='AI100 · '+u.ai+' · '+page(n)
   let img=`<img lang="en" alt="AI100 2026 · page ${n}" width="${detail.w}" height="${detail.h}" data-page-id="${id}" translate="no">`
   if(!large)img=btn('open',alt+' · '+u.zoom,img,`class="openpage" data-book="${k}" aria-haspopup="dialog"`)
   return `<div class="page-area">${img}${mark.map(([top,h])=>`<span class="guide" aria-hidden="true" style="top:${top}%;height:${h}%"></span>`).join('')}</div>`
 }


 function readerMenu(){
   return `<div class="read-mode" role="group" aria-label="${u.view}">${['w','a'].map(k=>`<button type="button" data-action="read" data-read="${k}" aria-pressed="${k===pane}">${k==='w'?u.aiPhoto:u.aiPlain}</button>`).join('')}</div>`
 }
 function panel(k){
   const n=state.a,notes=R.sheets['a'+n].notes
   const file=`${official(R.pdf+'#page='+n,u.miniPDF+' · '+page(n))}${notes.length?`<span class="note-nos">${u.notes} ${notes.map(j=>activation("ai",j,"["+j+"]","AI100 · "+u.notes+" "+j)).join(" ")}</span>`:''}`
   return `<figure class="original" id="book-a"><figcaption class="edge"><div class="tag">AI100<span>${u.ai}</span></div>${controls('a')}</figcaption><div class="stage">${sheet('a')}</div><div class="filing">${file}</div></figure>`
 }
 function readImgs(){all('img[data-page-id]').forEach(el=>{if(!el.hasAttribute('src'))el.src='ai100/'+el.dataset.pageId+'.webp'})}

 function textLinks(src,numbers){
   const pieces=src.split(/(https?:\/\/[^\s<>]+|\[\d+\])/g)
   return pieces.map(t=>{
    if(t.startsWith('https://')||t.startsWith('http://')){
     const uri=t.replace(/[.,]$/,'')
     return `<a href="${esc(uri)}" rel="noopener noreferrer" target="_blank">${esc(uri)}</a>`+esc(t.slice(uri.length))
    }
    if(/^\[\d+\]$/.test(t)&&numbers.includes(t.slice(1,-1)))return `<button class="line-ref" type="button" data-action="noteref" data-num="${t.slice(1,-1)}">${t}</button>`
    return esc(t).replaceAll('\n','<br>')
   }).join('')
 }
 function reading(k){
  const n=state[k],id=k+n,arr=R.full[id].en,notes=R.sheets[id].notes
  let html='',inTable=false
  arr.forEach((v,j)=>{
    if(inTable&&!v.includes('\t')){html+='</tbody></table></div>';inTable=false}
    if(v.includes('\t')){
      let cells=v.split('\t').map(c=>esc(c))
      if(!inTable){
        html+=`<div class="tableframe" tabindex="0"><table><thead><tr>${cells.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>`; inTable=true
      }else html+=`<tr><th scope="row">${cells.shift()}</th>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`
      return
    }
    const hit=/^\[(\d+)\]\s*/.exec(v), meta=/^(기준 쪽|Página de referencia|Reference page|OND-WP-)/i.test(v)||k==='a'&&(j===0||j===arr.length-1)
    if(hit){
     html+=`<p class="source-note" tabindex="-1" id="fn-${hit[1]}"><button class="line-ref" data-action="noteback" data-num="${hit[1]}" type="button">[${hit[1]}] ↑</button> ${textLinks(v.slice(hit[0].length),[])}</p>`
    }else if(meta)html+=`<p class="running">${esc(v)}</p>`
    else if(v.startsWith('#')||/^(?:제\d+(?:장 |권 |조\()|(?:Article|Chapter|Volume|Artículo|Capítulo|Volumen) \d+|전문$|Preámbulo$|Preamble$)/.test(v)||k==='o'&&n===232&&[0,2,6].includes(j)||k==='o'&&n===233&&j===2)html+='<h4>'+textLinks(v.replace(/^#/,''),notes)+'</h4>'
    else if(v.startsWith('>'))html+=`<blockquote>${textLinks(v.slice(1),notes)}</blockquote>`
    else html+=`<p>${k==="o"?annotate(id,j,v):textLinks(v,notes)}</p>`
  })
  if(inTable)html+='</tbody></table></div>'
  return `<section id="reading" aria-labelledby="read-heading"><div class="edge"><div class="tag" id="read-heading">${'AI100 · '}${u.plain}</div>${pane==='a'?controls('a',true):`<span class="read-number">${docName(k)} · ${page(n)}</span>`}</div><div class="page-text" tabindex="0" role="region" lang="en" aria-labelledby="read-heading" translate="no">${html}</div><div class="read-status">${u.alt}</div></section>`
 }
 function documents(){
  return readerMenu()+publicPane()+(pane==='w'?`<div class="pairlegend"><label><input id="mark" type="checkbox"${guide?' checked':''}>${u.marks}</label><span>${u.help}</span></div>`:'')
 }
 function zenLink(){return official('https://doi.org/'+R.doi,'DOI · '+u.report)}
 function ccwp(){return 'https://creativecommons.org/licenses/by-nc-nd/4.0/'+(lang==='en'?'':'deed.'+lang)}
 function noteLabel(){return `<div class="lic-line"><div>AI100 · Stanford University · ${official(cc,'CC BY-ND 4.0')}</div><div>ONDURU · ${zenLink()} · ${official(ccwp(),'CC BY-NC-ND 4.0')}</div><div><a href="#s9">${u.source}</a></div></div>`}

 function wpURL(l=lang,id=''){return 'https://onduru.com/'+l+'/whitepaper/'+(id?'#'+id:'')}
 function wordArticle(x){
   const [v,,article]=x.id.split('-'),vol=u.shortVol[+v.slice(1)-2]
   return lang==='ko'?vol+' 제'+article+'조 제'+x.p+'항':vol+' · '+'Art. '+article+' ('+x.p+')'
 }
 function otherEditions(id=''){
   return `<div class="other-eds" aria-label="${u.other}">${['ko','en','es'].map(l=>`<a href="${wpURL(l,id)}" lang="${l}" hreflang="${l}" translate="no" target="_blank" rel="noopener noreferrer">${{ko:'한국어',es:'Español',en:'English'}[l]} ↗</a>`).join('')}</div>`
 }
 function publicPane(){
   const ar=d.articles[state.j]
   return `<div class="edition-grid public-pair">${pane==="a"?reading("a"):panel("a")}<section class="clause" aria-labelledby="ed-h"><div class="edge"><div class="tag">${u.bookName}</div><span>${u.ed}</span></div>
     <div class="clause-body" lang="${lang}" translate="no">
      <div class="ed-brand">${u.locEdition} &ensp; / &ensp; ${u.shortVol[ar.id[1]-2]}</div>
      <h3 id="ed-h">${esc(ar.heading)}</h3>
      ${ar.points.map((x,j)=>`<p${ar.p===j+1?' class="selected-clause"':''}>${annotate("w"+state.i,j,x)}</p>`).join('')}
      ${state.i===2?`<h3 class="extra-clause">${esc(C.extra[lang].heading)}</h3><p>${annotate("w2",7,C.extra[lang].points[1])}</p><div class="extra-link">${official(wpURL(lang,"v2-article-7"),info().publishedWeb)}</div>`:""}
     </div>
     <div class="edition-note">${u.readInfo} ${official(wpURL(lang,ar.id),u.publicLink)} ${u.webPdf?' · '+official(u.webPdf,u.locEdition+' PDF'):''}</div>${otherEditions(ar.id)}</section>
    </div>`
 }
 function toPages(k='a'){return target(state.i,'p',state.a,state.o)+(k==='both'?'':'/'+k)}
 function modeLink(){
    const compare=state.v==='c'
    return `<button type="button" class="view-swap" data-action="mode" data-mode="${compare?'p':'c'}">${compare?`<svg viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><path d="M11 5Q7 2 1.5 3.5V17Q7 15.5 11 18Q15 15.5 20.5 17V3.5Q15 2 11 5V18"/></svg>${u.shortView}`:`← ${u.shortBack}`}</button>`
 }
 function issueBar(){
   return `<div class="page-head story-tools wp-note"><div class="chap-no"><span>${num(state.i)}</span>${esc(d.labels[state.i])}${ref(state.i+1)}</div>${modeLink()}</div>`
 }
 function study(){
   const {i,j}=state,q=d.chapters[j]
   const pageLinks=k=>R.keys[j][k].map(({n})=>`<a href="${target(i,'p',k==='a'?n:state.a,k==='o'?n:state.o)}/a">${page(n)}</a>`).join(' ')
   return `<details class="ref-index"><summary>${u.challenge}</summary><div class="deeper">
      <h4>${u.limits}</h4><p>${esc(q.limit)}</p>
      <h4>${u.tryout}</h4><p>${esc(q.test)}</p>
      <h4>${u.linked}</h4>
      <div class="page-links"><span>ONDURU · ${u.ed}</span><a href="${target(i,'p',state.a,state.o)}/a">${wordArticle(d.articles[j])} →</a></div>
      <div class="page-links"><span>AI100</span>${pageLinks('a')}</div>
      ${i===5?`<div class="page-links"><span>${u.related}</span><a href="#s1/p/47/53/a">AI100 · ${page(47)}</a></div>`:i===7?`<div class="page-links"><span>${u.related}</span><a href="#s2/p/48/38/a">ONDURU · ${wordArticle(d.articles[1])}</a></div>`:''}
     </div></details>`
 }
 function analysis(){
   const {j,i}=state,[heading,experience,problem,finding,meaning]=d.essay[j],ar=d.articles[j]
   const source=target(i,'p',ar.ai,ar.o)
   const wpCite=wordArticle(ar),quote=lang==='es'?'«'+ar.quote+'»':'“'+ar.quote+'”'
   const aiPages=R.keys[j].a.map(({n})=>`<a href="${target(i,'p',n,ar.o)}/a" aria-label="AI100 · ${page(n)}">${page(n)}</a>`).join(' &nbsp; ')
   return `<div id="spoken" class="essay" lang="${lang}">${issueBar()}
   <h2 class="question-title">${esc(heading)}</h2>
   <p class="experience">${esc(experience)}</p>
   <div class="positions">
     <section class="position wp-side">
       <h3>${u.bookName}<span class="origin wp-note">${u.ed}</span></h3>
       <blockquote lang="${lang}" translate="no">${esc(quote)}</blockquote>
       <div class="cite-line wp-note"><a href="${source}/a" title="${u.citation}">${wpCite} →</a></div>
     </section>
     <section class="position ai-side">
       <h3>${u.reportName}<span class="origin wp-note">${u.paper}</span></h3>
       <p>${esc(problem)}</p>
       <div class="cite-line wp-note">${aiPages}<span aria-hidden="true"> →</span> ${C.aiLinks[j].map(originButton).join(" ")}</div>
     </section>
   </div>
   <div class="finding"><h3>${esc(finding)}</h3>
     <p>${esc(meaning)}</p>
   </div></div>
   ${state.i===2?collection("w2"):""}${issueSources()}${study()}
   <div class="essay-credits"><span>On × Agent &nbsp; · &nbsp; 2026.12.21</span><a href="#s9">${u.source} →</a></div>`
 }

 function preface(){
   const clauseRef=`<sup class="wp-note">${activation('clause','w0:1','§1',u.clause+' · '+info().cl)}</sup>`
   const intro=esc(u.pre).replace("AI100","AI100"+ref(1))
   const clause=esc(u.pre2).replace(u.phrase,u.phrase+clauseRef)
   return `<div id="spoken" class="prose essay-start" lang="${lang}">
     <div class="page-head opening-head"><h2>${esc(u.preTop)}</h2></div>
     <p>${intro}</p><p>${clause}</p>
     <aside class="pref-ref wp-note">${activation('clause','w0:1','§1 &nbsp; '+esc(u.clause),u.clause+' · '+info().cl)}<span>${info().internal} ${page(57)} · ${official(wpURL(lang,'v3-article-30'),info().publishedWeb)}</span></aside>
     <p>${esc(u.pre3)}</p><p>${esc(u.future)}</p>
     <p class="epilogue wp-note">${esc(d.credit)}</p>
     </div><a href="#s1" class="article-next">${u.firstRead} →</a>`
 }
 function storyHead(){
   return `<header class="mast"><div class="mast-row"><h1 id="title">${esc(d.title)}</h1></div><span class="mast-tag" translate="no">ONDURU <b>·</b> AI100</span></header>`
 }

function legal(){
  return `<div id="spoken" class="prose" lang="${lang}"><h2 data-listen-after>${u.source}</h2><div class="licence"><h3 class="analysis-h">AI100 &nbsp; · &nbsp; ${u.aiName}</h3><p>${u.aiuse}</p>
  <p>${official(cc,'CC BY-ND 4.0 · '+u.lic)}<br>${official(R.ai,u.con)} &nbsp; · &nbsp; ${official(R.pdf+'#page=22',({ko:'인용 안내와 이용 조건',en:'How to cite and license',es:'Cómo citar y licencia'})[lang]+' · '+page(22))} &nbsp; · &nbsp; ${official(R.pdf+'#page=9','Iyad Rahwan · '+page(9))}</p>
  <h3 class="analysis-h">ONDURU &nbsp; · &nbsp; ${u.report}</h3>
  <p><cite lang="en" translate="no">ONDURU White Paper (Volumes 1-3: Philosophy, Governance and Constitution)</cite></p>
  <p><span translate="no">${official('https://doi.org/'+R.doi,'DOI '+R.doi)}</span><br><span lang="en" translate="no">© 2026 Sanghoon Lee</span><br>${official(ccwp(),'CC BY-NC-ND 4.0 · '+u.rights)}</p>
  <h3 class="analysis-h">${u.published}</h3>${otherEditions()}<p>${u.explain}</p>
  <h3 class="analysis-h">ONDURU &nbsp; · &nbsp; ${u.work}</h3><p>${u.wpu}</p></div>
  ${sourceDirectory()}<h3>${u.foot}</h3>${referenceNotes()}</div>`
}
 function progress(){
  const {i,v}=state
  function jump(x){return x>=1&&x<=7?target(x,v,...R.defaults[x-1])+(v==="p"&&pane!=="both"?"/"+pane:""):'#s'+x}
  return `<nav class="progress" aria-label="${u.label}">${i>0?`<a href="${jump(i-1)}">← &nbsp; ${esc(d.labels[i-1])}</a>`:'<span></span>'}${i<9?`<a href="${jump(i+1)}">${esc(d.labels[i+1])} &nbsp; →</a>`:`<a href="/${lang}/footsteps/#w-ai100">${u.back} →</a>`}</nav>`
 }

 function render(){
   const {i,j,v}=state
   if(i===0)return preface()
   if(i===8)return `<div id="spoken" class="prose essay-start" lang="${lang}"><div class="page-head opening-head"><h2 class="series-name">${u.discuss}</h2></div>${d.last.replace(/<h2[^>]*>.*?<\/h2>/,'')}</div>${progress()}`
   if(i===9)return legal()+progress()
   if(v==='c')return analysis()+progress()
   const top=`${issueBar()}<h2 class="evidence-title">${esc(d.essay[j][0])}</h2>${documents()}`
   return `<div class="evidence">${pane==='a'?`<div id="spoken" lang="${lang}">${top}</div>`:top}${pageIndex()}${issueSources()}
    <div class="source-strip"><span>${u.sourceMode}</span><a href="#s9">${u.source} →</a></div>${noteLabel()}</div>${progress()}`
 }


 function viewLang(hash){return hash.match(/~(ko|en|es)$/)?.[1]}
 function withLocale(h){return h.replace(/~(ko|en|es)$/,'')+'~'+lang}
 function refreshShell(){
   const tmp=document.createElement('template')
   tmp.innerHTML=d.skip+d.head+d.foot
   for(const s of ['.skip','.site-head','.site-foot .foot-menu']){
    const before=$(s),after=tmp.content.querySelector(s)
    if(before&&after)before.replaceWith(after)
   }
   $('nav.index').outerHTML=d.nav
   $('#main').lang=lang
   $('.ai100 .mast').outerHTML=storyHead()
   const opts=$('.site-foot .pick')
   if(opts){opts.lang=lang;all('.site-foot .pick [data-v]').forEach(b=>b.textContent=u.prefs[b.dataset.v])}
   document.dispatchEvent(new Event('onduru:sky'))
 }
 function localize(next){
   if(!R.doc[next]||lang===next)return

   lang=next;d=R.doc[lang];u=R.labels[lang];isKo=lang==='ko'
   cc='https://creativecommons.org/licenses/by-nd/4.0/'+(lang==='en'?'':'deed.'+lang)
   root.lang=lang
   refreshShell()
 }
 function switchLang(next){
   if(!R.doc[next]||next===lang)return
   const hash=here(),onChapter=$('#spoken'),txt=$('.page-text')
   let focusline=-1,dy=0,frac=txt?txt.scrollTop/Math.max(1,txt.scrollHeight-txt.clientHeight):0
   const isReading=onChapter||$('.ai100 .prose')
   if(isReading){
    const blocks=Array.from(isReading.querySelectorAll('h2,h3,p,blockquote,.notes li'))
    const y=$('.site-head').offsetHeight+8
    focusline=blocks.findIndex(n=>n.getBoundingClientRect().bottom>y)
    if(focusline>=0)dy=blocks[focusline].getBoundingClientRect().top
   }
   const remain=window.scrollY,open=$('details.ref-index')?.open
   localize(next)
   route=withLocale(hash)
   if(!record(false))try{history.replaceState(null,'',route)}catch{}
   apply(false,hash)
   requestAnimationFrame(()=>{
    const sc=$('.page-text')
    if(sc)sc.scrollTop=frac*Math.max(0,sc.scrollHeight-sc.clientHeight)
    if(open&&$('details.ref-index'))$('details.ref-index').open=true
    if(remain>40&&!state.n&&focusline>=0){
     let section=$('#spoken')||$('.ai100 .prose')
     let line=section?.querySelectorAll('h2,h3,p,blockquote,.notes li')[focusline]
     if(line)window.scrollBy(0,line.getBoundingClientRect().top-dy)
    }
    $('.lng3 a[hreflang="'+lang+'"]')?.focus({preventScroll:true})
   })
 }
 function turnToNote(btn,backwards){
   const n=btn.dataset.num
   const el=backwards?$('.page-text button[data-action="noteref"][data-num="'+n+'"]'):$('#fn-'+n)
   if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
 }


 function updateLinks(){
   all('.lng3 a[hreflang]').forEach(a=>a.hash=here().slice(1))
   all('nav.index a[href^="#s"]').forEach(a=>{
    const n=Number(a.getAttribute('href').slice(2))
    if(n===state.i){
      a.setAttribute('aria-current','location')
      let rail=$('nav.index'),box=rail.getBoundingClientRect(),bb=a.getBoundingClientRect()
      if(bb.left<box.left||bb.right>box.right)rail.scrollLeft+=bb.left-box.left-12
      if(bb.top<box.top||bb.bottom>box.bottom)rail.scrollTop+=bb.top-box.top-30
    }else a.removeAttribute('aria-current')
   })
 }
 const seats={}
 let spot=''
 function listenOn(){
   spot=route
   if(slot){slot.destroy();slot=null}
   if(!$('#spoken'))return
   slot=window.startAnalysis($('#spoken'))
   let t=$('#spoken .wpl-go span');if(t)t.textContent=u.read
 }
 function apply(focus=false,to=route){
   if($('#citation')?.open)$('#citation').close()
   if(modal.open)modal.close()
   if(slot){const k=slot.kept?slot.kept():null;if(k)seats[spot]=k;else delete seats[spot];slot.destroy();slot=null}


   state=decode(to)
   document.title=d.labels[state.i]+' · '+d.title+' — ONDURU'
   $('#read').innerHTML=render()
   $('#further').innerHTML=(state.i===8||state.i===9)?d.more:''
   root.dataset.guides=guide?'on':'off'
   readImgs()
   listenOn()
   updateLinks()
   if(focus){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
   requestAnimationFrame(()=>{
    if(state.n){
      let n=$('#n'+state.n)
      if(n){n.dataset.selected='true';n.setAttribute('tabindex','-1');n.focus({preventScroll:true});n.scrollIntoView({block:'start'})}
    }
    updateLinks()
    window.dispatchEvent(new Event('resize'))
   })
 }
 function move(h){
   h=withLocale(h)
   if(h===route){apply(true);return}
   route=h
   if(record(true)){apply(true);return}
   location.hash=h
 }
 function pageTurn(k,n){
   if(!R.keys[state.j][k].some(it=>it.n===n))return
   state[k]=n
   route=withLocale(here())
   if(!record(false))try{history.replaceState(null,'',route)}catch{}
   let b=$('#book-'+k)
   if(b)b.outerHTML=panel(k)
   if(pane==="a"&&$("#reading")){$("#reading").outerHTML=reading(k);listenOn()}
   const refEl=$('#cross-page')
   if(refEl)refEl.outerHTML=pageIndex()
   readImgs()
   if(modal.open)fillZoom()
   updateLinks()
 }
 function resize(){
   const scroll=$('.zoomscroll'),paper=$('.zoomscroll figure')
   if(!scroll||!paper)return
   paper.style.width=Math.round(Math.max(200,scroll.clientWidth-24)*scale)+'px'
   const hint=$('#scale')
   if(hint)hint.textContent=Math.round(scale*100)+'%'
 }
 function fillZoom(){
   const k=activeZoom
   let t=docName(k)+' · '+page(state[k])
   modal.innerHTML=`<div class="zoomnav"><strong id="ztitle" tabindex="-1">${t}</strong>${controls(k,true)}${k==="o"&&C.perView[k+state[k]]?activation("per-page",k+state[k],info().cl):""}<div class="tools">${btn('less',u.smaller,ico('minus'),'class="zoomb"')}<span id="scale" aria-live="polite"></span>${btn('more',u.larger,ico('plus'),'class="zoomb"')}${btn('width',u.normal,u.normal)}${btn('close',u.close,closeMark,'class="close x-close"')}</div></div><div class="zoomscroll" tabindex="0"><figure>${sheet(k,true)}</figure></div>`
   readImgs();resize()
   $('#ztitle').focus({preventScroll:true})
 }
 function step(k,by){
  const arr=R.keys[state.j][k],pos=arr.findIndex(q=>q.n===state[k])
  if(arr[pos+by])pageTurn(k,arr[pos+by].n)
 }
 function setScale(v){
   const el=$('.zoomscroll'),x=(el.scrollLeft+el.clientWidth/2)/scale,y=(el.scrollTop+el.clientHeight/2)/scale
   scale=Math.max(1,Math.min(4,v));resize()
   el.scrollLeft=x*scale-el.clientWidth/2;el.scrollTop=y*scale-el.clientHeight/2
 }
 document.addEventListener('change',e=>{
  if(e.target.id==='mark'){guide=e.target.checked;root.dataset.guides=guide?'on':'off'}
  if(e.target.matches('select[data-book]')){
   let k=e.target.dataset.book
   pageTurn(k,+e.target.value)
   $((modal.open?'#viewer':pane==='a'?'#reading':'#book-'+k)+' select')?.focus({preventScroll:true})
  }
 })
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   const languageSwitch=e.target.closest('.lng3 [hreflang]')
   if(languageSwitch){e.preventDefault();const href=languageSwitch.getAttribute("href").split("#")[0];location.assign(href+here());return}
   const a=e.target.closest('a[href^="#"]')
   if(a&&a.hash==='#main'){e.preventDefault();$('#main').focus();return}
   if(a){
     e.preventDefault()
     const h=a.getAttribute('href')
     if(/^#n[1-8]$/.test(h)){back=here();move('#s9/'+h.slice(1));return}
     if(a.classList.contains('backref')&&back&&+h.slice(2)===Number(back.match(/^#s(\d)/)?.[1])){move(back);return}
     if(a.closest('nav.index')&&/^#s[1-7]$/.test(h)){
      const i=+h.slice(2);move(i===state.i?target(i,'c',state.a,state.o):target(i,'c',...R.defaults[i-1]));return
     }
     move(h);return
   }
   const b=e.target.closest('button[data-action]')
   if(!b)return
   const {action,book:k,mode,to}=b.dataset
   if(action==='citation'){showCitation(b);return}
   if(action==='previous-note'&&refStack.length>1){refStack.pop();showCitation({dataset:refStack.at(-1)},true);return}
   if(action==='dismiss-note'){$('#citation').close();return}
   if(action==='read'){
     const q=b.dataset.read
     if(q!==pane)move(toPages(q))
     return
   }
   if(action==='noteref'||action==='noteback'){turnToNote(b,action==='noteback');return}
   if(action==='mode'){
    if(mode!==state.v)move(mode==='p'?toPages():target(state.i,mode,state.a,state.o))
   }else if(action==='goto'){
    move(target(state.i,'p',k==='a'?+to:state.a,k==='o'?+to:state.o))
   }else if(action==='prev'||action==='next'){
    step(k,action==='prev'?-1:1)
    const root=modal.open?'#viewer':pane==='a'?'#reading':'#book-'+k
    const focus=$(root+' button[data-action="'+action+'"]')
    ;(focus&&!focus.disabled?focus:$(root+' select'))?.focus({preventScroll:true})
   }else if(action==='open'){
    activeZoom=k;scale=1;modal.showModal();fillZoom()
   }else if(action==='close')modal.close()
   else if(action==='width')setScale(1)
   else if(action==='less'||action==='more')setScale(scale+(action==='more'?.25:-.25))
 })
 modal.addEventListener('close',()=>{if(modal.open)return;modal.innerHTML='';$('#book-'+activeZoom+' .openpage')?.focus({preventScroll:true});activeZoom=null})
 modal.addEventListener('keydown',e=>{
   if(e.target.matches('select'))return
   if(['ArrowRight','ArrowLeft','+','=','-','0'].includes(e.key)){
     e.preventDefault()
     if(e.key.startsWith('Arrow'))step(activeZoom,e.key==='ArrowRight'?1:-1)
     else setScale(e.key==='0'?1:scale+(e.key==='-'?-.25:.25))
   }
 })
 window.addEventListener('resize',()=>{if(modal.open)resize()})
 window.addEventListener('hashchange',()=>{
   if(masked&&!location.hash)return
   route=location.hash
   apply(true)
   if(masked)record(false)
 })
 window.addEventListener('popstate',e=>{
   const at=e.state&&e.state.onduruPath
   if(typeof at!=='string')return
   const cut=at.indexOf('#')
   if((cut<0?at:at.slice(0,cut))!==PATH)return
   route=cut<0?'':at.slice(cut)
   window.ONDURU_AT=at
   apply(true)
   if(slot&&slot.back)slot.back(seats[route])
 })
 window.addEventListener('pageshow',e=>{if(e.persisted&&masked)record(false)})
 document.addEventListener('click',e=>{
   if(!masked||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   const a=e.target.closest?.('a[href]')
   if(a&&a.target!=='_blank'&&a.origin===location.origin&&a.pathname==='/'&&!a.hash)try{history.replaceState({onduruPath:PATH+route},'',PATH+route)}catch{}
 },true)
 try{history.scrollRestoration='manual'}catch{}
 apply()
 record(false)

})();

(function () {
  var root = document.documentElement, sky = window.OnduruSky, box = document.querySelector('.pick');
  if (!box) return;
  function get(k, d) { try { return localStorage.getItem('onduru-' + k) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem('onduru-' + k, v); } catch (e) {} }
  function each(k, fn) { var bs = box.querySelectorAll('[data-pick="' + k + '"] button'); for (var i = 0; i < bs.length; i++) fn(bs[i]); }
  function press(k, test) { each(k, function (b) { b.setAttribute('aria-pressed', test(b.getAttribute('data-v')) ? 'true' : 'false'); }); }
  function type(v) { root.setAttribute('data-type', v); press('type', function (x) { return x === v; }); }
  type(get('type', root.getAttribute('data-type')));
  each('type', function (b) { b.addEventListener('click', function () { var v = this.getAttribute('data-v'); set('type', v); type(v); }); });
  
  function size(v) { if (v !== 'l' && v !== 'xl') v = 'm'; if (v === 'm') root.removeAttribute('data-size'); else root.setAttribute('data-size', v); press('size', function (x) { return x === v; }); }
  size(get('size', root.getAttribute('data-size') || 'm'));
  function anchor() {
    if ((window.pageYOffset || 0) < 4) return null;
    var hh = parseFloat(getComputedStyle(root).getPropertyValue('--head-h')) || 0;
    var els = document.querySelectorAll('main p, main li, main h1, main h2, main h3, main figure, main pre, main table, .doc p, .doc li, .doc h1, .doc h2');
    for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.height && r.bottom > hh + 8) return { el: els[i], top: r.top }; }
    return null;
  }
  each('size', function (b) { b.addEventListener('click', function () {
    var v = this.getAttribute('data-v'), a = anchor(); set('size', v); size(v);
    if (a) { var dy = a.el.getBoundingClientRect().top - a.top; if (Math.abs(dy) > 1) window.scrollBy(0, dy); }
    window.dispatchEvent(new Event('resize'));
  }); });
  function show() {
    var t = root.getAttribute('data-theme'), follows = sky ? sky.state().follows : false;
    press('theme', function (x) { return x === 'auto' ? follows : (!follows && x === t); });
    var m = document.querySelector('meta[name="theme-color"]'), c = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (m && c) m.setAttribute('content', c);
  }
  if (!sky) { root.setAttribute('data-theme', get('theme', root.getAttribute('data-theme'))); each('theme', function (b) { if (b.getAttribute('data-v') === 'auto') b.hidden = true; }); }
  each('theme', function (b) { b.addEventListener('click', function () {
    var v = this.getAttribute('data-v');
    if (v === 'auto') { if (sky) sky.follow('auto', false); }
    else if (sky) sky.pick(v); else { set('theme', v); root.setAttribute('data-theme', v); }
    show();
  }); });
  document.addEventListener('onduru:sky', show);
  box.hidden = false;
  show();
})();


(function () {
  var d = document, root = d.documentElement, box = d.querySelector('.pick'), last = -1;
  function headNow() { var hs = d.querySelectorAll('.site-head'), i; for (i = 0; i < hs.length; i++) if (hs[i].offsetHeight) return hs[i]; return null; }
  root.classList.add('h3-js');
  function lines(el) { var set = {}, n = 0; [].forEach.call(el.children, function (x) { if (!x.offsetHeight || getComputedStyle(x).display === 'none') return; var r = x.getBoundingClientRect(), k = Math.round((r.top + r.bottom) / 2 / 12); if (!set[k]) { set[k] = 1; n++; } }); return n; }
  function fit() {      
    var h = headNow(); if (h) {
      root.classList.remove('h3-two');
      var nav = h.querySelector('.site-nav'), c = h.querySelector('.ctl3');
      var ok = h.scrollWidth <= h.clientWidth + 1 && (!nav || nav.offsetHeight <= 56) && (!nav || !c || nav.getBoundingClientRect().right <= c.getBoundingClientRect().left + 1);
      if (!ok) root.classList.add('h3-two');
    }
    var fs = d.querySelectorAll('.site-foot'), f = null, i; for (i = 0; i < fs.length; i++) if (fs[i].offsetHeight) { f = fs[i]; break; }
    if (f) { root.classList.remove('h3-ftwo'); if (lines(f) > 1) root.classList.add('h3-ftwo'); }
  }
  function measure() {
    fit();
    var h = headNow(), hh = h ? h.offsetHeight : 0, nav = d.querySelector('nav.index');
    var sn = h && h.querySelector('.site-nav'), on = sn && sn.querySelector('[aria-current]');      
    if (on && sn.scrollWidth > sn.clientWidth + 1) { var ra = on.getBoundingClientRect(), rb = sn.getBoundingClientRect(); if (ra.right > rb.right) sn.scrollLeft += ra.right - rb.right + 4; else if (ra.left < rb.left) sn.scrollLeft -= rb.left - ra.left + 4; }
    root.style.setProperty('--head-h', hh + 'px');
    if (nav) { nav.style.top = ''; var base = parseFloat(getComputedStyle(nav).top) || 0; nav.style.top = (base + hh) + 'px'; }
    var key = hh + (root.classList.contains('h3-two') ? 'm' : '') + (root.classList.contains('h3-ftwo') ? 'f' : '');      
    if (key !== last) { last = key; try { window.dispatchEvent(new Event('onduru:head')); } catch (e) {} }
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(measure, 80); }
  measure(); window.addEventListener('resize', soon); window.addEventListener('load', measure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  function group(k) {
    var g = box && box.querySelector('[data-pick="' + k + '"]'); if (!g) return null;
    var bs = [].slice.call(g.querySelectorAll('button')).filter(function (b) { return !b.hidden; });
    return { bs: bs, i: Math.max(0, bs.indexOf(g.querySelector('button[aria-pressed="true"]'))) };
  }
  function sync() {
    [].forEach.call(d.querySelectorAll('[data-cyc]'), function (b) {
      var g = group(b.getAttribute('data-cyc')); if (!g || !g.bs.length) { b.hidden = true; return; }
      var v = b.getAttribute('data-name') + ': ' + g.bs[g.i].textContent; b.setAttribute('aria-label', v); b.title = v;
    });
  }
  d.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-cyc]'); if (!b) return;
    var g = group(b.getAttribute('data-cyc')); if (!g || !g.bs.length) return;
    g.bs[(g.i + 1) % g.bs.length].click(); setTimeout(sync, 0);
  });
  d.addEventListener('onduru:sky', sync); sync(); setTimeout(sync, 300);
  
  var vp = d.querySelector('meta[name="viewport"]'), base = vp && vp.getAttribute('content');
  function unzoom() { if (!vp || !window.visualViewport || window.visualViewport.scale <= 1.01) return; vp.setAttribute('content', base + ', maximum-scale=1'); setTimeout(function () { vp.setAttribute('content', base); }, 500); }
  window.addEventListener('orientationchange', function () { setTimeout(unzoom, 60); });
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', function () { setTimeout(unzoom, 60); });
})();
