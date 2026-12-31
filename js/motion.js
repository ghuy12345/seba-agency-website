/* Seba Agency · homepage scenes (GSAP 3 + ScrollTrigger, self-hosted in js/vendor)
   One function per section. Loaded after js/site.js, only on index.html.

   Rules
   - The markup and css/site.css hold the finished state. A scene may only set a start state
     itself, so the page is complete without this file.
   - GSAP animates custom properties, or elements that have none of the CSS properties
     translate, rotate, scale (GSAP would turn those into fixed pixels).
   - Entrances: enter(), once, never on scroll back. Scroll-linked: scrub, never both.
   - Text is never hidden by a scene, except inside Seba.riseLines.
   - Every scene runs inside gsap.matchMedia: it is reverted when the breakpoint or the
     reduced motion setting changes. Listeners and observers go into the returned clean-up. */

(function () {
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var Seba = window.Seba;
  if (!gsap || !ScrollTrigger || !Seba) return;
  gsap.registerPlugin(ScrollTrigger);

  // Same scale as the tokens in css/site.css
  var DUR = { fast: 0.18, base: 0.3, slow: 0.5, reveal: 0.75, cinematic: 1.2 };
  var EASE = { enter: 'expo.out', state: 'power3.out', spatial: 'power3.inOut' };
  var $ = function (selector, scope) { return (scope || document).querySelector(selector); };
  var $$ = function (selector, scope) { return gsap.utils.toArray((scope || document).querySelectorAll(selector)); };

  /* Plays build(timeline) once when the trigger enters the window. If the trigger is already
     in or above the window (reload, deep link) the scene is skipped and the finished state stays.
     If a fast jump has already passed it, the timeline goes straight to its end. */
  function enter(trigger, build, start) {
    if (!trigger || trigger.getBoundingClientRect().top < window.innerHeight * 0.9) return null;
    var timeline = gsap.timeline({ paused: true, defaults: { ease: EASE.enter, duration: DUR.reveal } });
    build(timeline);
    ScrollTrigger.create({
      trigger: trigger,
      start: start || 'top 85%',
      once: true,
      onEnter: function () {
        if (trigger.getBoundingClientRect().bottom < 0) timeline.progress(1);
        else timeline.play();
      }
    });
    return timeline;
  }

  /* Pointer position over an area as smoothed --mx and --my (-1 to 1) on that area.
     One loop per area, runs only while the value still changes. Mouse only. Returns a clean-up. */
  function pointer(area) {
    var target = { x: 0, y: 0 };
    var now = { x: 0, y: 0 };
    var rect = null;
    var running = false;
    var tick = function () {
      now.x += (target.x - now.x) * 0.09;
      now.y += (target.y - now.y) * 0.09;
      if (Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.002) {
        now.x = target.x;
        now.y = target.y;
        running = false;
        gsap.ticker.remove(tick);
      }
      area.style.setProperty('--mx', now.x.toFixed(4));
      area.style.setProperty('--my', now.y.toFixed(4));
    };
    var run = function () { if (!running) { running = true; gsap.ticker.add(tick); } };
    var measure = function () { rect = area.getBoundingClientRect(); };
    var forget = function () { rect = null; };
    var move = function (event) {
      if (!rect) measure();
      target.x = gsap.utils.clamp(-1, 1, ((event.clientX - rect.left) / rect.width) * 2 - 1);
      target.y = gsap.utils.clamp(-1, 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
      run();
    };
    var leave = function () { target.x = 0; target.y = 0; rect = null; run(); };
    area.addEventListener('pointerenter', measure);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', forget, { passive: true });
    return function () {
      gsap.ticker.remove(tick);
      area.removeEventListener('pointerenter', measure);
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', forget);
      area.style.removeProperty('--mx');
      area.style.removeProperty('--my');
    };
  }

  /* Each scene gets { desktop, fine } and may return a clean-up function. */
  var scenes = {};

  /* ---- Hero ---- */
  scenes.hero = function (is) {

  };
  /* ---- end Hero ---- */

  /* ---- Results ---- */
  scenes.results = function (is) {

  };
  /* ---- end Results ---- */

  /* ---- Problem ---- */
  scenes.problem = function (is) {

  };
  /* ---- end Problem ---- */

  /* ---- Services: creative strategy ---- */
  scenes.strategy = function (is) {

  };
  /* ---- end Services: creative strategy ---- */

  /* ---- Services: ad management ---- */
  scenes.ads = function (is) {

  };
  /* ---- end Services: ad management ---- */

  /* ---- Services: ecom consulting ---- */
  scenes.consulting = function (is) {

  };
  /* ---- end Services: ecom consulting ---- */

  /* ---- Creator Army ---- */
  scenes.army = function (is) {

  };
  /* ---- end Creator Army ---- */

  /* ---- Case studies ---- */
  scenes.cases = function (is) {
    // Card pictures move a few pixels against the pointer (css/site.css reads --mx and --my)
    if (!is.desktop || !is.fine) return undefined;
    var stops = $$('.cases .case').map(function (card) { return pointer(card); });
    return function () { stops.forEach(function (stop) { stop(); }); };
  };
  /* ---- end Case studies ---- */

  /* ---- Process ---- */
  scenes.process = function (is) {

  };
  /* ---- end Process ---- */

  /* ---- Founder ---- */
  scenes.founder = function (is) {
    var portrait = $('.founder .portrait');
    var photo = portrait && $('img', portrait);
    if (photo) {
      // Slightly larger than the frame, so the scroll movement never shows an edge
      gsap.set(photo, { '--base': 1.03 });
      gsap.fromTo(photo, { '--py': '-1.3%' }, {
        '--py': '1.3%',
        ease: 'none',
        scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true }
      });
      enter(portrait, function (tl) {
        tl.fromTo(portrait, { '--clip-x': '9%', '--clip-y': '11%' }, { '--clip-x': '0%', '--clip-y': '0%' }, 0)
          .fromTo(photo, { '--zoom': 1.06 }, { '--zoom': 1 }, 0);
      }, 'top 80%');
    }

    var quote = $('.founder__quote p');
    enter(quote, function (tl) { tl.call(function () { Seba.riseLines(quote); }, null, 0.01); }, 'top 88%');

    // Client line: quote, then name. Never hidden, only dimmed like the scroll reveal
    var words = $('.founder .small-testimonial');
    enter(words, function (tl) {
      tl.fromTo($$('blockquote, figcaption', words), { y: 14, opacity: 0.5 },
        { y: 0, opacity: 1, stagger: 0.12, clearProps: 'transform,opacity' });
    }, 'top 90%');
    return undefined;
  };
  /* ---- end Founder ---- */

  /* ---- Final call to action ---- */
  scenes.final = function (is) {
    var title = $('#final-title');
    enter(title, function (tl) { tl.call(function () { Seba.riseLines(title); }, null, 0.01); }, 'top 90%');

    // An open answer above changes where this section starts
    var faq = $('.faq__list');
    var timer = 0;
    var later = function () {
      clearTimeout(timer);
      timer = setTimeout(function () { ScrollTrigger.refresh(); }, 400);
    };
    if (faq) faq.addEventListener('toggle', later, true);
    return function () {
      clearTimeout(timer);
      if (faq) faq.removeEventListener('toggle', later, true);
    };
  };
  /* ---- end Final call to action ---- */

  gsap.matchMedia().add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 961px)',
    fine: '(hover: hover) and (pointer: fine)'
  }, function (context) {
    var is = context.conditions;
    if (!is.motion) return undefined;
    var cleanups = Object.keys(scenes).map(function (name) {
      // One broken scene must not stop the others
      try { return scenes[name](is); } catch (error) { console.error('motion: ' + name, error); return null; }
    });
    return function () { cleanups.forEach(function (fn) { if (typeof fn === 'function') fn(); }); };
  });

  // Section heights settle after the fonts and images have loaded
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
