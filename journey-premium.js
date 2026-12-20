/* ============================================================
   journey-premium.js — splits "2024 — System Development" into a
   big year and a title. Load it AFTER portfilioJS.js.
   ============================================================ */
(() => {
  'use strict';
  document.querySelectorAll('.timeline-item').forEach((item) => {
    if (item.querySelector('.jy-year')) return;               // already done
    const h3 = item.querySelector('.timeline-card h3');
    if (!h3) return;
    const text = h3.textContent.trim();
    const m = text.match(/^(.+?)\s+[—–-]\s+(.+)$/);           // "2021-2022 — The Beginning"
    if (!m) return;                                           // no dash: leave the heading alone

    const year = document.createElement('div');
    year.className = 'jy-year';
    year.setAttribute('aria-hidden', 'true');                 // read once, in the heading
    year.textContent = m[1].replace(/(\d)\s*-\s*(\d)/, '$1\u2013$2');   // 2021-2022 -> 2021–2022

    const sr = document.createElement('span');
    sr.className = 'jy-sr';
    sr.textContent = m[1] + ' — ';

    h3.textContent = '';
    h3.appendChild(sr);
    h3.appendChild(document.createTextNode(m[2]));

    item.insertBefore(year, item.firstChild);
  });
})();
