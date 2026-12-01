(() => {
  'use strict';

  const main = document.querySelector('.home main');
  if (!main || !window.matchMedia) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opening = document.getElementById('brand-opening');
  const visit = window.performance?.getEntriesByType?.('navigation')[0];
  if (opening?.showModal && !reduced.matches && !window.location.hash &&
      visit?.type !== 'back_forward' && document.visibilityState !== 'hidden') {
    const seenKey = 'circuitscope-opening-v1';
    try {
      if (!window.sessionStorage.getItem(seenKey)) {
        // Store first, so unavailable storage leaves the page directly usable.
        window.sessionStorage.setItem(seenKey, 'seen');
        opening.showModal();
        const dismiss = () => { if (opening.open) opening.close(); };
        const safetyTimeout = window.setTimeout(dismiss, 2700);
        const onAnimationEnd = event => {
          if (event.target === opening && event.animationName === 'opening-exit') dismiss();
        };
        const onMotionChange = event => { if (event.matches) dismiss(); };
        opening.addEventListener('animationend', onAnimationEnd);
        reduced.addEventListener?.('change', onMotionChange);
        opening.addEventListener('close', () => {
          window.clearTimeout(safetyTimeout);
          opening.removeEventListener('animationend', onAnimationEnd);
          reduced.removeEventListener?.('change', onMotionChange);
        }, {once: true});
      }
    } catch {
      // Page access never depends on the optional opening or browser storage.
    }
  }

  if (!window.IntersectionObserver || !window.MutationObserver || !Element.prototype.animate) return;
  const revealables = '.instrument, .library > .section-head, .field-card, .instagram-card, .about';
  const active = new Map();
  const observed = new WeakSet();

  // Everything stays visible before JS loads, on error, and when motion is disabled.
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reduced.matches || target.contains(document.activeElement)) continue;
      const animation = target.animate([
        {opacity: .78, transform: 'translateY(12px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)'});
      active.set(target, animation);
      animation.finished.then(() => active.delete(target), () => active.delete(target));
    }
  }, {rootMargin: '0px 0px -12px', threshold: .08});

  function observeWithin(root) {
    for (const element of root.querySelectorAll(revealables)) {
      if (observed.has(element)) continue;
      observed.add(element);
      reveal.observe(element);
    }
  }

  observeWithin(main);

  // The live Instagram section is inserted after the initial document render.
  const addedSections = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) observeWithin(node);
      }
    }
  });
  addedSections.observe(main, {childList: true});

  main.addEventListener('focusin', event => {
    for (const [element, animation] of active) {
      if (element.contains(event.target)) animation.cancel();
    }
  });

  reduced.addEventListener?.('change', event => {
    if (event.matches) {
      for (const animation of active.values()) animation.cancel();
    }
  });
})();
