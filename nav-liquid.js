/* ============================================================
   nav-liquid.js — liquid glass nav
   Load AFTER portfilioJS.js (before </body>), with nav-liquid.css.
   - sliding glass bubble (desktop bar + phone menu)
   - the highlighted link follows what you CLICK straight away, and
     follows the page correctly (also for tall sections) while you scroll
   - desktop: edge light follows the pointer, glass bends what is behind its edges
   ============================================================ */
(() => {
  'use strict';

  const CONFIG = {
    lens: true,          // Chrome / Edge: the glass bends what is behind its edges. false = off
    lensBand: 22,        // how far in from the edge the bending reaches (px)
    lensStrength: 56,    // how strongly it bends
    lensOnPhones: true,  // phones: only Chrome / Edge on Android can do it. Safari (iPhone) and Firefox keep the plain frosted bar
    blurPx: 5,           // blur behind the desktop bar (lighter = clearer glass). null = keep your original blur
    saturate: 1.5,       // colour boost behind the bar
    readingLine: 0.38,   // a section counts as "current" once its top passes this fraction of the screen
  };

  const nav = document.querySelector('nav');
  const ul  = nav && nav.querySelector('ul');
  if (!nav || !ul) return;
  const links = Array.from(ul.querySelectorAll('a.nav-link'));
  if (!links.length) return;
  const desktop = window.matchMedia('(min-width: 901px)');
  const reduce  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- layers ---------- */
  const mk = (cls) => { const el = document.createElement('span'); el.className = cls; el.setAttribute('aria-hidden', 'true'); return el; };
  const bubble = mk('nl-bubble');   ul.appendChild(bubble);        // at the END so li:nth-child() rules keep working
  const menuRim = mk('nl-menu-rim'); ul.appendChild(menuRim);
  const light = mk('nl-light');     nav.appendChild(light);
  const rim = mk('nl-rim');         nav.appendChild(rim);

  /* ---------- the active link: click first, page position second ---------- */
  const sections = links
    .map((a) => ({ a, el: document.querySelector(a.getAttribute('href') || '') }))
    .filter((s) => s.el);

  let locked = null;                                   // the link you clicked, until you scroll yourself

  function geometryActive() {
    if (!sections.length) return null;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
    if (atBottom) return sections[sections.length - 1].a;
    const line = window.innerHeight * CONFIG.readingLine;
    let pick = sections[0].a;
    sections.forEach((s) => { if (s.el.getBoundingClientRect().top <= line) pick = s.a; });
    return pick;
  }
  const findActive = () => links.find((a) => a.classList.contains('active')) || null;
  const setActive = (a) => links.forEach((l) => l.classList.toggle('active', l === a));
  const desired = () => locked || geometryActive();

  links.forEach((a) => a.addEventListener('click', () => { locked = a; setActive(a); }));
  const unlock = () => { locked = null; };
  window.addEventListener('wheel', unlock, { passive: true });
  window.addEventListener('touchstart', (e) => { if (!nav.contains(e.target)) unlock(); }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) unlock();
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const d = desired();
      if (d && findActive() !== d) setActive(d);
    });
  }, { passive: true });

  /* ---------- the sliding bubble ---------- */
  let current = null;
  let box = null;
  /* where the bubble should sit for a link. Returns null while the menu is closed:
     the browser reports every row at 0,0 then, so we wait until it is open and laid out. */
  /* position of a link inside the list. Adds up the offsets along the chain up to the list, because while
     the menu is animating the browser can report them relative to the <li> instead of the <ul>. */
  function posIn(el, root) {
    let x = 0, y = 0, n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return n === root ? { x, y } : { x: el.offsetLeft, y: el.offsetTop };
  }
  function rectOf(a) {
    if (!a.offsetWidth) return null;
    const p = posIn(a, ul);
    if (desktop.matches) return { x: p.x, y: p.y, w: a.offsetWidth, h: a.offsetHeight };
    const inset = 4;                                            // phone menu: the highlight spans the full card width
    return { x: inset, y: p.y, w: ul.clientWidth - inset * 2, h: a.offsetHeight };
  }
  const tf = (r, sy = 1) => `translate3d(${r.x}px, ${r.y}px, 0) scaleY(${sy})`;

  function place(r) {
    box = r;
    ul.classList.add('nl-ready');
    bubble.style.width  = r.w + 'px';
    bubble.style.height = r.h + 'px';
    bubble.style.transform = tf(r);
  }
  function slideTo(a, animate) {
    const to = rectOf(a);
    if (!to) return;                                           // menu closed: it is placed when it opens
    if (!animate || !box || reduce || !bubble.animate) { place(to); return; }
    const from = box;
    const x0 = Math.min(from.x, to.x), x1 = Math.max(from.x + from.w, to.x + to.w);
    const y0 = Math.min(from.y, to.y), y1 = Math.max(from.y + from.h, to.y + to.h);
    const mid = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };        // stretched across both links / rows
    bubble.getAnimations().forEach((an) => an.cancel());
    bubble.animate([
      { transform: tf(from), width: from.w + 'px', height: from.h + 'px' },
      { transform: tf(mid, 0.94), width: mid.w + 'px', height: mid.h + 'px', offset: 0.42 },
      { transform: tf(to), width: to.w + 'px', height: to.h + 'px' },
    ], { duration: 520, easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)' });
    place(to);
  }

  function sync(animate) {
    const want = desired();
    if (want && findActive() !== want) setActive(want);      // also corrects the page script when it disagrees
    const a = findActive();
    if (!a) { ul.classList.remove('nl-ready'); current = null; return; }
    if (a !== current && !rectOf(a)) { current = a; return; }   // closed phone menu: just remember it
    if (a === current) return;
    slideTo(a, animate && current !== null);
    current = a;
  }
  new MutationObserver(() => sync(true)).observe(ul, { attributes: true, attributeFilter: ['class'], subtree: true });
  sync(false);

  /* phone menu: when it opens, pop the bubble in on the active row */
  let wasOpen = ul.classList.contains('active');
  new MutationObserver(() => {
    const open = ul.classList.contains('active');
    if (open && !wasOpen && current) {
      // wait two frames so the menu is laid out, then put the bubble on the active row
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const r = rectOf(current);
        if (!r) return;
        bubble.getAnimations().forEach((an) => an.cancel());
        place(r);
        if (!reduce && bubble.animate) {
          bubble.animate([{ opacity: 0, scale: '0.9' }, { opacity: 1, scale: '1' }],
            { duration: 480, delay: 60, easing: 'cubic-bezier(0.32, 1.4, 0.5, 1)', fill: 'backwards' });
        }
      }));
    }
    wasOpen = open;
  }).observe(ul, { attributes: true, attributeFilter: ['class'] });

  const replace = () => { if (current) slideTo(current, false); };
  if (desktop.addEventListener) desktop.addEventListener('change', replace);
  window.addEventListener('resize', replace);
  window.addEventListener('load', replace);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);

  /* a small squeeze when you press a link */
  links.forEach((a) => a.addEventListener('pointerdown', () => bubble.classList.add('nl-press')));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => ul.addEventListener(ev, () => bubble.classList.remove('nl-press')));

  /* ---------- edge light follows the pointer (desktop) ---------- */
  nav.addEventListener('pointermove', (e) => {
    if (!desktop.matches || e.pointerType === 'touch') return;
    const r = nav.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
    nav.classList.add('nl-hover');
    rim.style.setProperty('--nl-x', x + 'px');
    light.style.setProperty('--nl-px', x + 'px');
  });
  nav.addEventListener('pointerleave', () => { nav.classList.remove('nl-hover'); rim.style.removeProperty('--nl-x'); });

  /* ---------- clearer glass + bending edges (desktop) ---------- */
  const lensOk = CONFIG.lens && window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#nl-lens) blur(2px)');
  const NS = 'http://www.w3.org/2000/svg';
  let feImage = null, baseFilter = null, lastW = 0, lastH = 0;

  if (lensOk) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;pointer-events:none';
    svg.innerHTML = '<filter id="nl-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      '<feImage id="nl-lens-map" x="0" y="0" width="10" height="10" preserveAspectRatio="none" result="map"/>' +
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${CONFIG.lensStrength}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.appendChild(svg);
    feImage = svg.querySelector('#nl-lens-map');
  }

  function buildMap(w, h, radius, band) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h); const d = img.data;
    const bx = w / 2, by = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - bx, py = y + 0.5 - by;
        const qx = Math.abs(px) - (bx - radius), qy = Math.abs(py) - (by - radius);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const dist = -(Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - radius);
        let nx = 0, ny = 0;
        if (ox > 0 || oy > 0) { const l = Math.hypot(ox, oy) || 1; nx = Math.sign(px) * ox / l; ny = Math.sign(py) * oy / l; }
        else if (qx > qy) nx = Math.sign(px) || 1; else ny = Math.sign(py) || 1;
        const f = Math.pow(Math.max(0, 1 - dist / band), 2);
        const i = (y * w + x) * 4;
        d[i] = 128 + 127 * (-nx * f); d[i + 1] = 128 + 127 * (-ny * f); d[i + 2] = 128; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function applyGlass() {
    const phoneLens = lensOk && CONFIG.lensOnPhones;
    if (!desktop.matches && !phoneLens) {                    // phones without the lens: leave your bar exactly as it is
      nav.style.removeProperty('backdrop-filter'); nav.style.removeProperty('-webkit-backdrop-filter'); return;
    }
    const r = nav.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h) return;
    if (baseFilter === null) {
      if (CONFIG.blurPx == null) {
        const cs = getComputedStyle(nav).backdropFilter;
        baseFilter = (cs && cs !== 'none') ? cs : 'blur(10px)';
      } else {
        baseFilter = `blur(${CONFIG.blurPx}px) saturate(${CONFIG.saturate})`;
      }
    }
    let f = baseFilter;
    if (lensOk) {
      if (w !== lastW || h !== lastH) {
        lastW = w; lastH = h;
        const url = buildMap(w, h, Math.min(h / 2, 30), CONFIG.lensBand);
        feImage.setAttribute('width', w); feImage.setAttribute('height', h);
        feImage.setAttribute('href', url);
        feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
      }
      f = baseFilter + ' url(#nl-lens)';                    // blur first, then bend the edges
    }
    nav.style.backdropFilter = f;
    nav.style.webkitBackdropFilter = f;
  }
  let t = 0;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(applyGlass, 150); });
  if (desktop.addEventListener) desktop.addEventListener('change', applyGlass);
  applyGlass();
})();
