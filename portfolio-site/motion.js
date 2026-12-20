/* Motion helpers shared by the home page and the case-study pages.
   Everything here is an extra: without JavaScript, without the Web Animations API, or for visitors
   who prefer reduced motion, content is simply shown in place.

   - Motion.enter(root, delay): plays the entrance of the elements tagged data-enter inside root,
     one after another. data-enter="words" splits a heading into words that rise out of a mask.
   - Motion.reveal(elements): fades and lifts elements in the first time they scroll into view.
   - Motion.roll(buttons): the label of a pill button rolls up to a fresh copy on hover. */
const Motion = (() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canAnimate = !reduced && typeof Element.prototype.animate === 'function';
  const EXPO = 'cubic-bezier(.16, 1, .3, 1)';
  const QUINT = 'cubic-bezier(.22, 1, .36, 1)';
  const root = document.documentElement;
  if (canAnimate) root.classList.add('motion');

  // Only the starting keyframe is given, so each animation ends on the element's own styles
  // (hover lifts and parallax keep working), and fill "backwards" holds it hidden during its delay.
  // offset: 0 matters: a lone keyframe without it counts as the END keyframe, which plays the
  // entrance in reverse (visible, fading out, then snapping back).
  const from = (el, keyframe, options) => el.animate([{...keyframe, offset: 0}], {fill: 'backwards', ...options});

  /* Wrap every word of a heading in a mask: <span class="sw-o"><span class="sw-i">word</span></span>.
     Inline elements (the gold italic words, for example) are kept, with their words wrapped inside. */
  const split = (el) => {
    if (el.dataset.split) return [...el.querySelectorAll('.sw-i')];
    el.dataset.split = '1';
    const walk = (node) => [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) return walk(child);
      if (child.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const outer = document.createElement('span');
        const inner = document.createElement('span');
        outer.className = 'sw-o';
        inner.className = 'sw-i';
        inner.textContent = part;
        outer.append(inner);
        frag.append(outer);
      });
      child.replaceWith(frag);
    });
    walk(el);
    return [...el.querySelectorAll('.sw-i')];
  };

  /* Scroll reveals wait until an entrance (or the section curtain) has finished uncovering the page */
  let revealHold = 0;
  const hold = (ms) => { revealHold = Math.max(revealHold, performance.now() + ms); };

  const enter = (scope, delay = 0) => {
    root.classList.add('ready');
    if (!canAnimate || !scope) return;
    let t = delay;
    let last = delay;
    scope.querySelectorAll('[data-enter]').forEach(el => {
      if (!el.getClientRects().length) return; // hidden on this screen size
      const kind = el.dataset.enter;
      if (kind === 'media') {
        // Pictures settle from a slight zoom while they fade up, alongside the text
        from(el, {opacity: 0, transform: 'scale(1.06)'}, {duration: 1600, delay, easing: EXPO});
      } else if (kind === 'float') {
        from(el, {opacity: 0, transform: 'translateY(48px) scale(.97)'}, {duration: 1400, delay: delay + 180, easing: EXPO});
      } else if (kind === 'fade') {
        from(el, {opacity: 0}, {duration: 1400, delay: delay + 300, easing: 'ease-out'});
      } else if (kind === 'words') {
        const words = split(el);
        words.forEach((word, i) => from(word, {transform: 'translateY(110%)'}, {duration: 1100, delay: t + i * 45, easing: EXPO}));
        last = t + words.length * 45;
        t += 110 + Math.min(words.length, 12) * 30;
      } else {
        from(el, {opacity: 0, transform: 'translateY(22px)'}, {duration: 900, delay: t, easing: EXPO});
        last = t;
        t += 80;
      }
    });
    hold(Math.max(last, t) - 120);
  };

  const io = ('IntersectionObserver' in window) && canAnimate && new IntersectionObserver(entries => {
    const shown = entries.filter(e => e.isIntersecting).map(e => e.target);
    const wait = Math.max(0, revealHold - performance.now());
    shown.forEach((el, i) => {
      io.unobserve(el);
      el.classList.add('is-in');
      from(el, {opacity: 0, transform: 'translateY(32px)'}, {duration: 850, delay: wait + Math.min(i, 6) * 90, easing: QUINT});
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});

  const reveal = (elements) => {
    if (!io) return;
    elements.forEach(el => {
      if (el.hasAttribute('data-reveal')) return;
      el.setAttribute('data-reveal', '');
      io.observe(el);
    });
  };

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const roll = (buttons) => buttons.forEach(btn => {
    if (btn.dataset.roll || btn.children.length) return; // plain text labels only
    const text = btn.textContent.trim();
    if (!text) return;
    btn.dataset.roll = '1';
    btn.innerHTML = `<span class="roll"><span class="roll-in"><span>${escapeHtml(text)}</span><span aria-hidden="true">${escapeHtml(text)}</span></span></span>`;
  });

  return {canAnimate, reduced, EXPO, from, split, enter, hold, reveal, roll};
})();
