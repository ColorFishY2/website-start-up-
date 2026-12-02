(function () {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('is-loading');

  if (window.lucide) {
    window.lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
  }
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('trackcard.website-theme') || 'light'; } catch (_) {}
  document.documentElement.dataset.theme = savedTheme;
  const themeButton = document.getElementById('website-theme');
  if (themeButton) {
    themeButton.setAttribute('aria-label', savedTheme === 'dark' ? 'Helles Design einschalten' : 'Dunkles Design einschalten');
    themeButton.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('trackcard.website-theme', next); } catch (_) {}
      themeButton.setAttribute('aria-label', next === 'dark' ? 'Helles Design einschalten' : 'Dunkles Design einschalten');
    });
  }
  const menuButton = document.getElementById('website-menu');
  const nav = document.querySelector('.site-header nav');
  menuButton?.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Menü öffnen' : 'Menü schließen');
    nav.classList.toggle('menu-open', !expanded);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('menu-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  function initIntro() {
    const intro = document.getElementById('intro-screen');
    let seen = false;
    try { seen = sessionStorage.getItem('trackcard.intro-seen') === 'true'; } catch (_) {}
    if (!intro || reduceMotion || seen) {
      document.body.classList.remove('is-loading');
      intro?.remove();
      return;
    }
    try { sessionStorage.setItem('trackcard.intro-seen', 'true'); } catch (_) {}
    const markText = intro.querySelector('.intro-mark span');
    const logo = intro.querySelector('.intro-mark img');
    const finish = () => {
      intro.classList.add('complete');
      document.body.classList.remove('is-loading');
      setTimeout(() => intro.remove(), 850);
    };
    if (window.gsap) {
      gsap.timeline({ onComplete: finish })
        .from(logo, { scale: .72, opacity: 0, duration: .55, ease: 'power3.out' })
        .to(markText, { opacity: 1, y: 0, duration: .45, ease: 'power2.out' }, '-=.15')
        .to(intro.querySelector('.intro-mark'), { scale: 1.04, duration: .5 })
        .to(intro.querySelector('.intro-mark'), { opacity: 0, duration: .25 }, '-=.1')
        .to(intro, { duration: .1 });
    } else {
      markText.style.opacity = '1';
      markText.style.transform = 'none';
      setTimeout(finish, 700);
    }
  }

  function initSmoothScroll() {
    if (reduceMotion) return;
    if (window.Lenis) {
      const lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .9 });
      lenis.on('scroll', () => {
        if (window.ScrollTrigger) ScrollTrigger.update();
      });
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }

  function initScrollHeader() {
    const header = document.querySelector('.site-header');
    const progress = document.querySelector('.page-progress span');
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 40);
      if (progress) {
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      }
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  function initCounter(el) {
    const target = Number(el.dataset.counter);
    if (reduceMotion) { el.textContent = target; return; }
    if (window.gsap) {
      const state = { value: 0 };
      gsap.to(state, {
        value: target, duration: 1.8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
        onUpdate: () => { el.textContent = Math.round(state.value); }
      });
    } else {
      el.textContent = target;
    }
  }

  function initFallbackAnimations() {
    if (reduceMotion) return;
    document.querySelectorAll('.section-heading, .idea-grid, .area-grid article, .benefit-list article, .metric-grid article')
      .forEach(el => el.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  function initGSAP() {
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-content > *', { y: 28, opacity: 0, duration: .85, stagger: .09 })
      .from('.phone-stage', { x: 60, opacity: 0, duration: 1.1, rotate: 4 }, '-=.7');

    gsap.to('.phone', {
      y: -18, rotateY: 5, rotateZ: -1,
      duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut',
      scrollTrigger: { trigger: '.hero', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }
    });

    gsap.to('.phone-stage', {
      y: -90, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });

    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.to(el, {
        y: 0, opacity: 1, duration: .8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 84%', once: true }
      });
    });

    const story = document.querySelector('.product-story');
    const panels = [...document.querySelectorAll('.story-panel')];
    const vehicle = document.querySelector('.map-vehicle');
    const ticket = document.querySelector('.story-ticket');
    gsap.to('.story-device', {
      rotateY: 5, ease: 'none',
      scrollTrigger: { trigger: story, start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
    gsap.to(vehicle, {
      x: 150, y: -20, ease: 'none',
      scrollTrigger: { trigger: story, start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
    gsap.to(ticket, {
      y: -8, scale: 1.02, ease: 'none',
      scrollTrigger: { trigger: story, start: '35% top', end: '70% top', scrub: 1 }
    });

    const steps = panels.length;
    for (let i = 0; i < steps; i++) {
      ScrollTrigger.create({
        trigger: story,
        start: `${i / steps * 100}% top`,
        end: `${(i + 1) / steps * 100}% top`,
        onEnter: () => setStory(i),
        onEnterBack: () => setStory(i)
      });
    }
  }

  function setStory(index) {
    document.querySelectorAll('.story-panel').forEach((panel, i) => {
      panel.classList.toggle('active', i === index);
    });
  }

  function initCardHover() {
    if (reduceMotion || matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.area-grid article').forEach(card => {
      card.addEventListener('mousemove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `translateY(-6px) rotateY(${x * 4}deg) rotateX(${y * -4}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  initIntro();
  initSmoothScroll();
  initScrollHeader();
  initFallbackAnimations();
  initGSAP();
  initCardHover();
  document.querySelectorAll('[data-counter]').forEach(initCounter);
})();
