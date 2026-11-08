(() => {
  'use strict';
  const root = document.documentElement;
  const languageButtons = [...document.querySelectorAll('[data-set-language]')];
  const map = document.querySelector('#site-map');
  const mapTrigger = document.querySelector('.map-trigger');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gsap = window.gsap;
  let media;
  let mapOpener;

  function updateLabels() {
    const language = root.lang === 'en' ? 'en' : 'zh';
    document.title = document.body.dataset[language === 'en' ? 'titleEn' : 'titleZh'];
    const description = document.querySelector('meta[name="description"]');
    description.content = description.dataset[language];
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLanguage === language)));
    document.querySelectorAll('[data-label-zh]').forEach(element => {
      element.setAttribute('aria-label', element.dataset[language === 'en' ? 'labelEn' : 'labelZh']);
    });
  }

  let mapClosing = false;
  function openMap() {
    if (!map || map.open || typeof map.showModal !== 'function') return;
    mapOpener = document.activeElement;
    mapClosing = false;
    map.showModal();
    if (gsap && !reduceMotion.matches) {
      gsap.fromTo(map, { y: 22, scale: .975, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .48, ease: 'power4.out', clearProps: 'transform,opacity' });
      gsap.fromTo(map.querySelectorAll('.map-link'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .045, delay: .08, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }
  function closeMap() {
    if (!map?.open || mapClosing) return;
    if (!gsap || reduceMotion.matches) { map.close(); return; }
    mapClosing = true;
    gsap.to(map, { y: 12, scale: .985, opacity: 0, duration: .2, ease: 'power2.in', onComplete: () => {
      map.close();
      gsap.set(map, { clearProps: 'transform,opacity' });
      mapClosing = false;
    } });
  }
  mapTrigger?.addEventListener('click', openMap);
  document.querySelector('.map-close')?.addEventListener('click', closeMap);
  map?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { if (map.open) map.close(); }));
  map?.addEventListener('cancel', event => { event.preventDefault(); closeMap(); });
  map?.addEventListener('close', () => {
    if (!map.open && mapOpener?.isConnected) mapOpener.focus({ preventScroll: true });
  });
  map?.addEventListener('click', event => {
    if (event.target !== map) return;
    const bounds = map.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMap();
  });
  document.addEventListener('keydown', event => {
    const editing = event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]');
    if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) {
      event.preventDefault();
      openMap();
    }
  });

  // Ease the reading indicator toward its target instead of jumping on every scroll event.
  let progressFrame = 0;
  let progressTarget = 0;
  let progressCurrent = 0;
  function renderProgress() {
    progressFrame = 0;
    const difference = progressTarget - progressCurrent;
    progressCurrent = reduceMotion.matches || Math.abs(difference) < .0005 ? progressTarget : progressCurrent + difference * .18;
    root.style.setProperty('--read-progress', progressCurrent.toFixed(4));
    if (progressCurrent !== progressTarget && !progressFrame) progressFrame = requestAnimationFrame(renderProgress);
  }
  function requestProgress() {
    const max = root.scrollHeight - root.clientHeight;
    progressTarget = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    if (!progressFrame) progressFrame = requestAnimationFrame(renderProgress);
  }
  window.addEventListener('scroll', requestProgress, { passive: true });
  window.addEventListener('resize', requestProgress, { passive: true });
  window.addEventListener('pageshow', requestProgress);

  function setupInteractions() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.querySelectorAll('.panel, .profile-card, .note-link, .contact-card, .focus-box p').forEach(element => {
      let frame = 0;
      let rotateX;
      let rotateY;
      let lift;
      if (gsap) {
        element.classList.add('tilt-card');
        gsap.set(element, { transformPerspective: 1000, transformOrigin: '50% 50%' });
        rotateX = gsap.quickTo(element, 'rotationX', { duration: .16, ease: 'power2.out' });
        rotateY = gsap.quickTo(element, 'rotationY', { duration: .16, ease: 'power2.out' });
        lift = gsap.quickTo(element, 'y', { duration: .25, ease: 'power2.out' });
      }
      const reset = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        rotateX?.(0);
        rotateY?.(0);
        lift?.(0);
      };
      element.addEventListener('pointerenter', () => { if (!reduceMotion.matches) lift?.(-4); });
      element.addEventListener('pointermove', event => {
        if (reduceMotion.matches || frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const bounds = element.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
          const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
          element.style.setProperty('--pointer-x', `${x * bounds.width}px`);
          element.style.setProperty('--pointer-y', `${y * bounds.height}px`);
          rotateX?.((.5 - y) * 10);
          rotateY?.((x - .5) * 10);
        });
      }, { passive: true });
      element.addEventListener('pointerleave', reset);
      element.addEventListener('pointercancel', reset);
    });

    const scene = document.querySelector('.orbit-scene');
    const orbit = document.querySelector('.orbit-svg');
    if (!gsap || !scene || !orbit) return;
    const rotateX = gsap.quickTo(orbit, 'rotationX', { duration: .9, ease: 'power3.out' });
    const rotateY = gsap.quickTo(orbit, 'rotationY', { duration: .9, ease: 'power3.out' });
    scene.addEventListener('pointermove', event => {
      if (reduceMotion.matches || window.innerWidth <= 800) return;
      const bounds = scene.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      rotateX(-y * 5);
      rotateY(x * 5);
    }, { passive: true });
    scene.addEventListener('pointerleave', () => { rotateX(0); rotateY(0); });
  }

  function animatePage(runEntrance = true) {
    if (!gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(window.ScrollTrigger);
    media?.revert();
    media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 801px)' }, context => {
      if (!context.conditions.motion) return;
      const distance = context.conditions.desktop ? 30 : 16;
      if (runEntrance) {
        const entrance = [...document.querySelectorAll('[data-entrance]')].filter(element => element.getClientRects().length);
        gsap.from(entrance, { y: distance, opacity: 0, duration: 1.05, stagger: .085, ease: 'power4.out', clearProps: 'transform,opacity' });
      }
      document.querySelectorAll('[data-reveal]').forEach(element => {
        window.ScrollTrigger.create({ trigger: element, start: 'top 94%', once: true, onEnter: () => {
          gsap.from(element, { y: distance * .7, opacity: 0, duration: .85, ease: 'power3.out', clearProps: 'transform,opacity' });
          const title = element.querySelector('.section-title');
          if (title) gsap.fromTo(title, { '--rule-scale': 0 }, { '--rule-scale': 1, duration: .9, ease: 'power3.out' });
        } });
      });
      const scene = document.querySelector('.orbit-scene');
      if (scene && context.conditions.desktop) {
        const spin = gsap.to('.orbit-spinner', { rotation: 360, duration: 90, repeat: -1, ease: 'none' });
        window.ScrollTrigger.create({ trigger: scene, start: 'top bottom', end: 'bottom top', onToggle: self => spin.paused(!self.isActive) });
        gsap.to('.orbit-svg', { y: -24, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.1 } });
        if (runEntrance) gsap.from('.orbit-track', { opacity: 0, duration: 1.8, delay: .35, clearProps: 'opacity' });
      }
    });
  }

  languageButtons.forEach(button => button.addEventListener('click', () => {
    const language = button.dataset.setLanguage;
    if ((root.lang === 'en' ? 'en' : 'zh') === language) return;
    root.lang = language === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('dmcnczy-language', language); } catch (_) { /* Storage can be disabled. */ }
    updateLabels();
    animatePage(false);
    if (gsap && !reduceMotion.matches) {
      gsap.fromTo('.main', { opacity: .68 }, { opacity: 1, duration: .38, ease: 'power2.out', clearProps: 'opacity' });
    }
    window.ScrollTrigger?.refresh();
    requestProgress();
  }));

  reduceMotion.addEventListener('change', () => {
    if (!gsap) return;
    gsap.killTweensOf('.main, .site-map, .tilt-card');
    gsap.set('.main, .site-map', { clearProps: 'transform,opacity' });
    gsap.set('.tilt-card', { rotationX: 0, rotationY: 0, y: 0, clearProps: 'transform' });
    animatePage(false);
  });
  updateLabels();
  animatePage();
  setupInteractions();
  requestProgress();
  document.fonts?.ready.then(() => {
    window.ScrollTrigger?.refresh();
    requestProgress();
  });
})();
