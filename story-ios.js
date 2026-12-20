/* ============================================================
   story-ios.js — extras for the iOS story viewer.
   Doesn't touch portfilioJS.js. Load it AFTER portfilioJS.js.
   Adds: swipe down to close, hold-to-hide controls, focus handling.
   ============================================================ */
(() => {
  'use strict';
  const overlay  = document.getElementById('storyOverlay');
  if (!overlay) return;
  const viewer   = overlay.querySelector('.story-viewer');
  const closeBtn = document.getElementById('storyClose');
  const ring     = document.getElementById('storyRing');
  if (!viewer || !closeBtn) return;
  const isOpen = () => overlay.classList.contains('open');
  viewer.setAttribute('tabindex', '-1');   // focus lands on the card; Tab then reaches the close button

  /* focus: into the dialog when it opens, back to the ring when it closes */
  let wasOpen = false;
  new MutationObserver(() => {
    const open = isOpen();
    if (open && !wasOpen) setTimeout(() => viewer.focus({ preventScroll: true }), 60);
    if (!open && wasOpen) { viewer.classList.remove('is-paused'); if (ring) ring.focus({ preventScroll: true }); }
    wasOpen = open;
  }).observe(overlay, { attributes: true, attributeFilter: ['class'] });

  /* fix: portfilioJS.js leaves an inline `animation: none` on each progress bar, so the bars
     never fill. Clear it as soon as a bar is marked as animating. */
  const progress = document.getElementById('storyProgress');
  if (progress) {
    new MutationObserver((list) => {
      list.forEach((m) => {
        const el = m.target;
        if (el.classList && el.classList.contains('animating') && el.style.animationName === 'none') el.style.animation = '';
      });
    }).observe(progress, { attributes: true, attributeFilter: ['class'], subtree: true });
  }

  /* hold to pause: fade the progress bars, header and caption out */
  const hold    = () => { if (isOpen()) viewer.classList.add('is-paused'); };
  const release = () => viewer.classList.remove('is-paused');
  ['mousedown', 'touchstart'].forEach((e) => viewer.addEventListener(e, hold, { passive: true }));
  ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((e) => viewer.addEventListener(e, release, { passive: true }));

  /* swipe down to close */
  let x0 = 0, y0 = 0, dy = 0, tracking = false, locked = false, justSwiped = false;

  viewer.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    dy = 0; tracking = true; locked = false;
  }, { passive: true });

  viewer.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
    if (!locked) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      if (my > 0 && Math.abs(my) > Math.abs(mx)) { locked = true; viewer.style.transition = 'none'; overlay.style.transition = 'none'; }
      else { tracking = false; return; }
    }
    dy = Math.max(0, my);
    viewer.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 400) / 1600})`;
    overlay.style.opacity  = String(1 - Math.min(dy, 300) / 600);
  }, { passive: true });

  const reset = () => { viewer.style.transition = ''; viewer.style.transform = ''; overlay.style.transition = ''; overlay.style.opacity = ''; };

  const end = () => {
    if (!tracking) return;
    tracking = false;
    if (!locked) return;
    locked = false;
    justSwiped = true;
    setTimeout(() => { justSwiped = false; }, 350);
    if (dy > 110) {
      viewer.style.transition  = 'transform .25s ease, opacity .25s ease';
      overlay.style.transition = 'opacity .25s ease';
      viewer.style.transform   = 'translateY(70vh) scale(.85)';
      overlay.style.opacity    = '0';
      setTimeout(() => { viewer.style.transition = 'none'; overlay.style.transition = 'none'; closeBtn.click(); }, 250);
      setTimeout(reset, 450);
    } else {
      void viewer.offsetWidth;   // let the card spring back
      reset();
    }
    dy = 0;
  };
  viewer.addEventListener('touchend', end, { passive: true });
  viewer.addEventListener('touchcancel', end, { passive: true });

  /* a swipe must not count as a tap on the left/right zones */
  viewer.addEventListener('click', (e) => { if (justSwiped) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
