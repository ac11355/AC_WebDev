
(() => {
  'use strict';

  const doc = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const canAnimate = hasGsap && !reduced;

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger); 
  }

  if (!canAnimate) doc.classList.remove('js');

  const entering = doc.classList.contains('pt-enter');
  try { sessionStorage.removeItem('pt'); } catch (_) {}

  /* ---------- 1. Page transitions ---------- */
  function initTransitions() {
    if (!canAnimate) { doc.classList.remove('pt-enter'); return; }

    // white screen & logo
    const wipe = document.createElement('div');
    wipe.className = 'page-wipe';
    wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = typeof LOGO_SVG !== 'undefined' ? LOGO_SVG.replace('logo-svg', 'wipe-svg') : '';
    document.body.appendChild(wipe);

    const mark = wipe.querySelector('svg');
    const antennaLeft = wipe.querySelector('.antenna-left');
    const antennaRight = wipe.querySelector('.antenna-right');
    if (mark) {
      gsap.set([antennaLeft, antennaRight], { svgOrigin: '148 219' });
    }

    if (entering) {
      gsap.set(wipe, { autoAlpha: 1 });
      doc.classList.remove('pt-enter');
      const arrive = gsap.timeline({ delay: 0.15 });
      if (mark) arrive.to(mark, { scale: 1.25, duration: 0.6, ease: 'power2.in' }, 0);
      arrive.to(wipe, { autoAlpha: 0, duration: 0.55, ease: 'power1.inOut' }, 0.05);
    } else {
      gsap.set(wipe, { autoAlpha: 0 });
      doc.classList.remove('pt-enter');
    }

    let leaving = false;
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || leaving || e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;

      const url = new URL(a.href, location.href);
      if (!/^(https?|file):$/.test(url.protocol)) return;       
      if (url.origin !== location.origin) return;                
      if (url.pathname === location.pathname) return;            
      if (!/(\.html|\/)$/.test(url.pathname)) return;            

      e.preventDefault();
      leaving = true;
      try { sessionStorage.setItem('pt', '1'); } catch (_) {}
      const go = () => { location.href = a.href; };
      setTimeout(go, 2500);                                      

      try {
        if (mark) {
          gsap.set(mark, { scale: 1 });
          gsap.set(antennaLeft, { rotation: 40, scale: 0.8, opacity: 0 });
          gsap.set(antennaRight, { rotation: -40, scale: 0.8, opacity: 0 });
        }
      
        const leave = gsap.timeline({ onComplete: go });
        leave.to(wipe, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' }, 0);
        if (mark) {
          leave
            .to(antennaLeft, { rotation: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' }, 0.1)
            .to(antennaRight, { rotation: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' }, 0.1);
        }
      } catch (err) {
        go();
      }
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) { leaving = false; gsap.set(wipe, { autoAlpha: 0 }); }
    });
  }

  /* ----------Intro animation ---------- */
  function initIntro() {
    if (!canAnimate) return;
    const tl = gsap.timeline({
      delay: entering ? 0.55 : 0.1,
      defaults: { ease: 'power3.out', clearProps: 'transform,opacity' },
    });
    tl.from('nav > ul > li', { y: -18, opacity: 0, duration: 0.6, stagger: 0.07 });
    tl.from('.logo', { opacity: 0, duration: 0.8, clearProps: 'opacity' }, 0);

    if (document.body.classList.contains('home-page')) {
      tl.from('.marquee', { opacity: 0, y: 40, duration: 0.9, stagger: 0.15 }, 0.2);
    } else {
      tl.from('.side-list li', { x: -16, opacity: 0, duration: 0.5, stagger: 0.04 }, 0.2);
    }
  }

  /* ---------- ScrollTrigger ---------- */
  function initScroll() {
    if (!window.ScrollTrigger) return;
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none none',   
        },
      });
    });

    // Scrollspy
    gsap.utils.toArray('article[id]').forEach((section) => {
      const link = document.querySelector(
        `.side-list a[data-spy-link="${section.id}"]`
      );
      if (!link) return;

      ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onToggle: (self) => {
          link.classList.toggle('is-active', self.isActive);
        },
      });
    });
  }

//  Marquee slowdown
  function initMarquee() {
    if (!canAnimate) return;
    document.querySelectorAll('.marquee').forEach((marquee) => {
      const groups = marquee.querySelectorAll('.marquee-group');
      if (!groups.length) return;
      const reverse = marquee.classList.contains('marquee-horizontal');
      const tween = gsap.fromTo(groups,
        { xPercent: reverse ? -100 : 0 },
        { xPercent: reverse ? 0 : -100, duration: 30, ease: 'none', repeat: -1 });

      // Glide to a near-stop on hover so work is easy to click, then ease back up.
      marquee.addEventListener('mouseenter', () => gsap.to(tween, { timeScale: 0.12, duration: 0.8, overwrite: true }));
      marquee.addEventListener('mouseleave', () => gsap.to(tween, { timeScale: 1, duration: 1, overwrite: true }));
      marquee.addEventListener('focusin', () => gsap.to(tween, { timeScale: 0, duration: 0.4, overwrite: true }));
      marquee.addEventListener('focusout', () => gsap.to(tween, { timeScale: 1, duration: 0.8, overwrite: true }));
    });
  }

  /* ---------- Lightbox polish ---------- */
  function initLightboxes() {
    const boxes = [...document.querySelectorAll('.lightbox')];
    if (!boxes.length) return;

    const current = () => boxes.find((b) => b.id === location.hash.slice(1));
    const home = (b) => document.getElementById((b.getAttribute('href') || '').slice(1));

    window.addEventListener('hashchange', () => {
      const b = current();
      if (!b || !canAnimate) return;
      gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.3, clearProps: 'opacity' });
      gsap.fromTo(b.querySelector('img'), { scale: 0.92, y: 20 },
        { scale: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
    });

    window.addEventListener('keydown', (e) => {
      const b = current();
      if (!b) return;
      if (e.key === 'Escape') { location.hash = b.getAttribute('href'); return; }
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;

      // Step through only what's currently visible, in the order it's currently shown.
      const list = boxes
        .filter((x) => { const h = home(x); return !h || !h.classList.contains('is-hidden'); })
        .sort((x, y) => {
          const hx = home(x), hy = home(y);
          if (!hx || !hy || hx === hy) return 0;
          return hx.compareDocumentPosition(hy) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });
      const i = list.indexOf(b);
      if (i < 0 || list.length < 2) return;
      e.preventDefault();
      location.hash = list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length].id;
    });
  }

  initTransitions();
  initIntro();
  initScroll();
  initMarquee();
  initLightboxes();
})();