/* ============================================================
   certbook.js — "My Certifications" 3D book
   v2.0.0 — Liquid Glass edition: wraps leaf faces in .cb-sheet so
   inner pages sit inset within overhanging hardcover boards,
   keeping cert/verification layout, modal, and mobile intact.
   ============================================================ */
(() => {
  'use strict';
  const root = document.getElementById('CB');
  if (!root) return;

  const NAME = 'ANTHONY BOMPETSHI';
  const CERTS = [
    {
      title: 'AI Automation',
      sub: 'Workflows',
      issuer: 'EduCourse',
      year: '2026',
      date: '30 November 2026',
      hue: '#329dd2',
      img: 'certs/AI-Automation-Course.png',
      pdf: 'certs/AI-Automation-Course.pdf'
    },
    {
      title: 'Google Ads',
      sub: 'Campaigns',
      issuer: 'EduCourse',
      year: '2026',
      date: '30 November 2026',
      hue: '#ff4c2b',
      img: 'certs/Google-Ads-Fundamentals.png',
      pdf: 'certs/Google-Ads-Fundamentals.pdf'
    },
    {
      title: 'Networking',
      sub: 'IT Infrastructure',
      issuer: 'EduCourse',
      year: '2026',
      date: '30 November 2026',
      hue: '#329dd2',
      img: 'certs/Computer-Networking-and-IT-Infrastructure.png',
      pdf: 'certs/Computer-Networking-and-IT-Infrastructure.pdf'
    },
    {
      title: 'FNB App Academy',
      sub: 'App Development · Digital Entrepreneurship',
      issuer: 'University of Johannesburg',
      year: '2026',
      date: '6 December 2026',
      hue: '#ff4c2b',
      img: 'certs/UJ-Certificate-web.jpg',
      pdf: 'certs/UJ-Certificate-web.pdf'
    }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = window.matchMedia('(max-width: 800px)');
  const onMQ = (fn) => (mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn));

  const desk = $('cbDesk'), tilt = $('cbTilt'), book = $('cbBook'), track = $('cbTrack');
  const dotsEl = $('cbDots'), prev = $('cbPrev'), next = $('cbNext');
  if (!book || !track) return;

  function art(c) {
    const h = c.hue, t = c.title.length > 14 ? 18 : 24, T = esc(c.title);
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 480'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#10284a'/><stop offset='.6' stop-color='#080f1b'/><stop offset='1' stop-color='#1d0c10'/></linearGradient>
<radialGradient id='r' cx='.5' cy='0' r='.8'><stop offset='0' stop-color='${h}' stop-opacity='.35'/><stop offset='1' stop-color='${h}' stop-opacity='0'/></radialGradient></defs>
<rect width='400' height='480' fill='url(#g)'/><rect width='400' height='480' fill='url(#r)'/>
<rect x='18' y='18' width='364' height='444' rx='14' fill='none' stroke='${h}' stroke-width='2.5'/>
<rect x='27' y='27' width='346' height='426' rx='9' fill='none' stroke='${h}' stroke-width='.8' opacity='.5'/>
<g transform='translate(164,52)'><rect width='72' height='72' rx='20' fill='${h}'/><g transform='translate(12,12)'><path d='M24 11 4 20l20 9 20-9z' fill='#fff'/><path d='M12 26.5V34c3 3 7.3 4.5 12 4.5S33 37 36 34v-7.5l-12 5.4z' fill='#fff' opacity='.8'/></g></g>
<text x='200' y='150' font-family='Georgia,serif' font-size='13' fill='#fff' fill-opacity='.8' text-anchor='middle' letter-spacing='4'>${esc(c.issuer.toUpperCase())}</text>
<text x='200' y='174' font-family='Georgia,serif' font-size='11' fill='#fff' fill-opacity='.5' text-anchor='middle' letter-spacing='2' font-style='italic'>certificate of completion</text>
<line x1='150' y1='192' x2='250' y2='192' stroke='${h}'/>
<text x='200' y='238' font-family='Georgia,serif' font-size='${t + 4}' font-weight='700' fill='#fff' text-anchor='middle'>${T}</text>
<text x='200' y='264' font-family='Georgia,serif' font-size='13' fill='#fff' fill-opacity='.7' text-anchor='middle'>${esc(c.sub)}</text>
<text x='200' y='328' font-family='Georgia,serif' font-size='10.5' fill='#fff' fill-opacity='.5' text-anchor='middle' letter-spacing='2'>AWARDED TO</text>
<text x='200' y='356' font-family='Georgia,serif' font-size='20' font-weight='700' fill='#fff' text-anchor='middle'>${esc(NAME)}</text>
<path d='M130 400c14-18 22 8 34-6s14-10 26-2 18-12 30 0' fill='none' stroke='${h}' stroke-width='1.6' stroke-linecap='round'/>
<line x1='120' y1='412' x2='280' y2='412' stroke='#fff' stroke-opacity='.25'/>
<text x='200' y='434' font-family='Georgia,serif' font-size='10' fill='#fff' fill-opacity='.45' text-anchor='middle'>${esc(c.date)}</text></svg>`);
  }
  const srcOf = (c) => c.img || art(c);

  /* iOS-style glass app icons */
  const CAP  = '<path d="M24 11 4 20l20 9 20-9z" fill="#fff"/><path d="M12 26.5V34c3 3 7.3 4.5 12 4.5S33 37 36 34v-7.5l-12 5.4z" fill="#fff" opacity=".8"/><path d="M42 22v11" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
  const PLUS = '<path d="M24 13v22M13 24h22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
  const icon = (g) => `<span class="cb-icon" aria-hidden="true"><svg viewBox="0 0 48 48">${g}</svg></span>`;

  const LOGO = 'images/ab-logo.png'; // your 3D "AB" image (transparent PNG)
  const coverFront = `<div class="cb-cover-t"><span class="cb-logo"><img src="${LOGO}" alt="AB logo" onerror="this.remove()"></span><div><span class="cb-cover-kicker">2026</span><h2>Certifications</h2><p>${CERTS.length} certificates</p></div></div>`;

  const certFace = (c, i, tap) =>
    `<div class="cb-cflex">` +
      `<div class="cb-cert" role="button" tabindex="0" data-open="${i}" aria-label="Open ${esc(c.title)} certificate"><img src="${srcOf(c)}" alt="" loading="lazy" decoding="async" onload="var p=this.parentNode;if(this.naturalWidth>this.naturalHeight*1.1){p.classList.add('is-wide');p.style.aspectRatio=this.naturalWidth+' / '+this.naturalHeight}"></div>` +
      `<div class="cb-cap">` +
        `<h4>${esc(c.title)}</h4>` +
        `<p class="cb-ci">${esc(c.sub)}</p>` +
        `<p class="cb-cm">${esc(c.issuer)} &middot; ${esc(c.year)}</p>` +
        `<p class="cb-cd">Issued ${esc(c.date)}</p>` +
        `<span class="cb-chip">${c.pdf ? 'Verified &middot; PDF on file' : 'Verification in progress'}</span>` +
        `<span class="cb-more">${tap ? 'Tap' : 'Click'} to enlarge &rarr;</span>` +
      `</div>` +
    `</div>`;

  const faces = [
    `<div class="cb-toc"><h3>Contents</h3><p>${CERTS.length} certificates. Choose one to jump straight to its page.</p>${CERTS.map((c, i) => `<button type="button" class="cb-btn cb-toc-item" data-jump="${i}"><span>${esc(c.title)}</span><small>${esc(c.year)} &nbsp;&rsaquo;</small></button>`).join('')}</div>`,
    ...CERTS.map((c, i) => certFace(c, i, false))
  ];
  if (CERTS.length % 2) faces.push('');
  faces.push(`<div class="cb-cover-t">${icon(PLUS)}<div><span class="cb-cover-kicker">Up next</span><h2>More soon</h2><p>New certificates land here.</p></div></div>`);
  faces.push(`<div class="cb-cover-t cb-end">${icon(CAP)}<p>${esc(NAME)}</p></div>`);

  const leaves = [[coverFront, faces[0]]];
  for (let k = 1; 2 * k < faces.length; k++) leaves.push([faces[2 * k - 1], faces[2 * k]]);
  const N = leaves.length;

  let state = 0, mIndex = 0;
  const total = () => (mq.matches ? CERTS.length : N + 1);
  const cur   = () => (mq.matches ? mIndex : state);

  leaves.forEach((l, i) => {
    const d = document.createElement('div');
    d.className = 'cb-leaf' + (i === 0 ? ' cb-cover' : '');
    d.tabIndex = 0;
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', i === 0 ? 'Open the book' : i === N - 1 ? 'Close the book' : 'Turn the page');
    const last = i === N - 1;
    const frontHint = i === 0 ? '<span class="cb-edge-hint">Open &rsaquo;</span>' : '<span class="cb-edge-hint">Next &rsaquo;</span>';
    const backHint  = '<span class="cb-edge-hint">&lsaquo; Back</span>';
    const pgF = `<span class="cb-pg cb-fr">${String(2 * i + 1).padStart(2, '0')} / ${String(2 * N).padStart(2, '0')}</span>`;
    const pgB = `<span class="cb-pg cb-bl">${String(2 * i + 2).padStart(2, '0')} / ${String(2 * N).padStart(2, '0')}</span>`;
    d.innerHTML =
      `<div class="cb-face cb-f"><div class="cb-sheet">${l[0]}${frontHint}${pgF}</div></div>` +
      `<div class="cb-face cb-b${last ? ' cb-back-cover' : ''}"><div class="cb-sheet">${l[1]}${backHint}${pgB}</div></div>`;
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-open],[data-jump]')) return;
      if (i === state) step(1); else if (i === state - 1) step(-1);
    });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); d.click(); }
    });
    book.appendChild(d);
  });
  const leafEls = [...book.querySelectorAll('.cb-leaf')];

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i < total(); i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cb-btn';
      b.setAttribute('aria-label', 'Go to ' + (mq.matches ? CERTS[i].title : 'spread ' + (i + 1)));
      b.addEventListener('click', () => go(i));
      dotsEl.appendChild(b);
    }
  }
  function ui() {
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('cb-on', i === cur()));
    prev.disabled = cur() === 0;
    next.disabled = cur() === total() - 1;
  }
  function renderBook() {
    leafEls.forEach((l, i) => {
      l.classList.toggle('cb-flipped', i < state);
      l.classList.remove('cb-peek');
      l.style.zIndex = i < state ? i + 1 : N - i + 1;
      l.setAttribute('aria-hidden', String(i !== state && i !== state - 1));
    });
    book.classList.toggle('cb-s-start', state === 0);
    book.classList.toggle('cb-s-end', state === N);
  }

  let flipTimer = null, flippingEl = null;
  function go(i) {
    if (mq.matches) {
      mIndex = Math.max(0, Math.min(CERTS.length - 1, i));
      const s = track.children[mIndex];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    } else {
      const prevState = state;
      state = Math.max(0, Math.min(N, i));

      if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
      if (flippingEl) { flippingEl.classList.remove('cb-flipping'); flippingEl = null; }

      const activeIdx = state > prevState ? prevState : Math.max(0, state);
      const targetLeaf = leafEls[activeIdx];
      if (targetLeaf) {
        targetLeaf.classList.add('cb-flipping');
        flippingEl = targetLeaf;
      }

      renderBook();

      flipTimer = setTimeout(() => {
        if (flippingEl) { flippingEl.classList.remove('cb-flipping'); flippingEl = null; }
        flipTimer = null;
      }, 900);
    }
    ui();
  }
  const step = (d) => go(cur() + d);
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  CERTS.forEach((c, i) => {
    const s = document.createElement('div');
    s.className = 'cb-slide';
    s.innerHTML = certFace(c, i, true);
    track.appendChild(s);
  });
  let raf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bd = 1e9;
      [...track.children].forEach((s, i) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < bd) { bd = d; best = i; }
      });
      mIndex = best;
      [...track.children].forEach((s, i) => s.classList.toggle('cb-on', i === best));
      ui();
    });
  }, { passive: true });
  onMQ(() => { buildDots(); ui(); if (mq.matches) setTimeout(() => track.dispatchEvent(new Event('scroll')), 50); });

  if (desk) {
    let deskEvt = null, deskTick = false;
    const applyDeskTilt = () => {
      deskTick = false;
      const e = deskEvt;
      if (!e) return;
      const r = desk.getBoundingClientRect();
      tilt.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 6.5).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 4.5).toFixed(2) + 'deg');
    };
    desk.addEventListener('pointermove', (e) => {
      if (mq.matches || e.pointerType === 'touch') return;
      deskEvt = e;
      if (!deskTick) { deskTick = true; requestAnimationFrame(applyDeskTilt); }
    });
    desk.addEventListener('pointerleave', () => {
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--rx', '0deg');
    });
  }

  let cardEvt = null, cardTick = false;
  const applyCardTilt = () => {
    cardTick = false;
    const e = cardEvt;
    if (!e) return;
    const c = e.target.closest && e.target.closest('.cb-cert');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', x * 100 + '%');
    c.style.setProperty('--my', y * 100 + '%');
    c.style.setProperty('--ty', ((x - 0.5) * 14).toFixed(1) + 'deg');
    c.style.setProperty('--tx', ((0.5 - y) * 14).toFixed(1) + 'deg');
  };
  book.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || flippingEl) return;
    cardEvt = e;
    if (!cardTick) { cardTick = true; requestAnimationFrame(applyCardTilt); }
  });
  book.addEventListener('pointerout', (e) => {
    const c = e.target.closest && e.target.closest('.cb-cert');
    if (c) { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); }
  });

  const X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const modal = document.createElement('div');
  modal.className = 'cb-modal';
  modal.id = 'cbModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'cbMt');
  modal.innerHTML = `
    <div class="cb-panel">
      <button type="button" class="cb-btn cb-x" id="cbMx" aria-label="Close">${X_ICON}</button>
      <div class="cb-pimg"><img id="cbMi" alt=""></div>
      <div class="cb-pbody">
        <h3 id="cbMt"></h3>
        <p class="cb-meta" id="cbMm"></p>
        <a class="cb-cta" id="cbMl" target="_blank" rel="noopener">View PDF</a>
        <div class="cb-pnav">
          <button type="button" class="cb-btn" id="cbMp">&larr; Prev</button>
          <button type="button" class="cb-btn" id="cbMn">Next &rarr;</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);

  let openI = -1, lastFocus = null, locked = false;
  function fill(i) {
    openI = (i + CERTS.length) % CERTS.length;
    const c = CERTS[openI];
    $('cbMi').src = srcOf(c);
    $('cbMi').alt = c.title + ' certificate';
    $('cbMt').textContent = c.title;
    $('cbMm').textContent = `${c.sub} \u00b7 ${c.issuer} \u00b7 ${c.date}`;
    const l = $('cbMl');
    if (c.pdf) {
      l.href = c.pdf;
      l.textContent = 'View PDF';
      l.classList.remove('cb-off');
      l.removeAttribute('aria-disabled');
    } else {
      l.removeAttribute('href');
      l.textContent = 'PDF coming soon';
      l.classList.add('cb-off');
      l.setAttribute('aria-disabled', 'true');
    }
  }
  function openModal(i, from) {
    lastFocus = from || document.activeElement;
    fill(i);
    modal.classList.add('cb-open');
    if (!document.body.classList.contains('no-scroll')) { document.body.classList.add('no-scroll'); locked = true; }
    $('cbMx').focus();
  }
  function closeModal() {
    modal.classList.remove('cb-open');
    if (locked) { document.body.classList.remove('no-scroll'); locked = false; }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('cbMx').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  $('cbMp').addEventListener('click', () => fill(openI - 1));
  $('cbMn').addEventListener('click', () => fill(openI + 1));

  root.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'), j = e.target.closest('[data-jump]');
    if (o) openModal(+o.dataset.open, o);
    if (j) go(Math.floor((+j.dataset.jump + 1) / 2) + 1);
  });

  root.addEventListener('keydown', (e) => {
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('cb-cert')) {
      e.preventDefault(); openModal(+t.dataset.open, t); return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (t === track || (desk && (t === desk || desk.contains(t)))) {
        e.stopPropagation();
        if (t !== track) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
      }
    }
  });
  modal.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') fill(openI - 1);
    if (e.key === 'ArrowRight') fill(openI + 1);
    if (e.key === 'Tab') {
      const f = [...modal.querySelectorAll('button, a[href]')].filter((x) => !x.disabled);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  let sx = null;
  book.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 50) step(d < 0 ? 1 : -1);
    sx = null;
  });

  const ring = document.querySelector('.cursor-outline');
  if (ring) {
    [root, modal].forEach((el) => {
      el.addEventListener('mouseover', (e) => {
        if (e.target.closest('a, button, .cb-cert, .cb-leaf')) ring.classList.add('cursor-hover');
      });
      el.addEventListener('mouseout', (e) => {
        if (e.target.closest('a, button, .cb-cert, .cb-leaf') &&
            !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('a, button, .cb-cert, .cb-leaf'))) {
          ring.classList.remove('cursor-hover');
        }
      });
    });
  }

  buildDots(); renderBook(); ui();
  if (mq.matches) track.children[0].classList.add('cb-on');
  if (desk && 'IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (mq.matches || state !== 0) return;
      setTimeout(() => { if (state === 0) leafEls[0].classList.add('cb-peek'); }, 500);
      setTimeout(() => leafEls[0].classList.remove('cb-peek'), 1700);
    }, { threshold: 0.4 });
    io.observe(desk);
  }
})();