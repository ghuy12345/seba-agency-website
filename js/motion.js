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
    var hero = $('.hero');
    if (!hero) return undefined;
    // Exit: css/site.css turns --exit into movement, the page keeps scrolling as usual
    gsap.fromTo(hero, { '--exit': 0 }, {
      '--exit': 1,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 25%', scrub: true }
    });
    // Pointer depth and tilt, desktop with a mouse only
    return is.desktop && is.fine ? pointer(hero) : undefined;
  };
  /* ---- end Hero ---- */

  /* ---- Results ---- */
  scenes.results = function (is) {
    var stats = $('.results .stats');
    var card = $('.results .quote-card');
    var cleanups = [];

    // Numbers count up once from 60 % of their value. While they count, screen readers get the
    // final figure and the running one is hidden from them; then the original text comes back.
    var counters = $$('.results dd.number').map(function (dd) {
      var node = dd.firstChild;
      var parts = node && node.nodeValue.match(/^(\D*)(\d+(?:\.(\d+))?)(\D*)$/);
      if (!parts) return null;
      var counter = { share: 0.6, done: false, running: null };
      var write = function () {
        if (counter.running) counter.running.textContent = parts[1] + (parts[2] * counter.share).toFixed((parts[3] || '').length) + parts[4];
      };
      counter.prepare = function () {
        if (counter.done || counter.running) return;
        var real = document.createElement('span');
        real.className = 'sr-only';
        counter.running = document.createElement('span');
        counter.running.setAttribute('aria-hidden', 'true');
        dd.replaceChild(real, node);
        real.appendChild(node);
        dd.appendChild(counter.running);
        write();
      };
      counter.restore = function () {
        counter.done = true;
        if (!counter.running) return;
        dd.textContent = '';
        dd.appendChild(node);
        counter.running = null;
      };
      counter.write = write;
      return counter;
    }).filter(Boolean);

    var scene = enter(stats, function (timeline) {
      timeline.fromTo(stats, { '--draw-top': 0 }, { '--draw-top': 1, duration: DUR.slow }, 0);
      timeline.fromTo($$('.stat + .stat', stats), { '--draw': 0 }, { '--draw': 1, duration: DUR.slow, stagger: 0.1 }, 0.1);
      counters.forEach(function (counter, i) {
        timeline.to(counter, {
          share: 1, duration: DUR.cinematic, ease: 'power2.out',
          onStart: counter.prepare, onUpdate: counter.write, onComplete: counter.restore
        }, i * 0.1);
      });
    });
    if (scene) {
      // Set the start values while the numbers are still just below the window
      ScrollTrigger.create({
        trigger: stats,
        start: 'top bottom',
        once: true,
        onEnter: function () { counters.forEach(function (counter) { counter.prepare(); }); }
      });
      cleanups.push(function () { counters.forEach(function (counter) { counter.restore(); }); });
    }

    // The quote rises line by line, once
    var quote = $('.quote-card__quote p', card);
    if (quote && quote.getBoundingClientRect().top > window.innerHeight * 0.95) {
      ScrollTrigger.create({
        trigger: quote,
        start: 'top 92%',
        once: true,
        onEnter: function () { if (quote.getBoundingClientRect().bottom > 0) Seba.riseLines(quote); }
      });
    }

    // The picture behind the quote moves a little slower than the card
    if (is.desktop && card) {
      gsap.fromTo(card, { '--drift': '-20px' }, {
        '--drift': '20px', ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }

    return function () { cleanups.forEach(function (fn) { fn(); }); };
  };
  /* ---- end Results ---- */

  /* ---- Problem ---- */
  scenes.problem = function (is) {
    var cleanups = [];

    // The three bars of the mark appear one after the other inside the answer
    enter($('.answer-card'), function (timeline) {
      var mark = $('.answer-card__mark');
      mark.classList.add('is-building');
      timeline.eventCallback('onComplete', function () { mark.classList.remove('is-building'); });
      cleanups.push(function () { mark.classList.remove('is-building'); });
      ['--bar-1', '--bar-2', '--bar-3'].forEach(function (bar, i) {
        var from = {};
        var to = { duration: DUR.slow };
        from[bar] = '0%';
        to[bar] = '100%';
        timeline.fromTo(mark, from, to, 0.2 + i * 0.07);
      });
    }, 'top 80%');

    var done = function () { cleanups.forEach(function (fn) { fn(); }); };
    if (!is.fine) return done;

    // Light behind the hovered pain point follows the pointer. The item is measured on
    // entering and after a scroll, not on every move; CSS does the smoothing.
    var items = $$('.pain');
    var rect = null;
    var forget = function () { rect = null; };
    var move = function (event) {
      var item = event.currentTarget;
      if (!rect || event.type === 'pointerenter') rect = item.getBoundingClientRect();
      item.style.setProperty('--px', Math.round(event.clientX - rect.left) + 'px');
      item.style.setProperty('--py', Math.round(event.clientY - rect.top) + 'px');
    };
    items.forEach(function (item) {
      item.addEventListener('pointerenter', move);
      item.addEventListener('pointermove', move);
    });
    window.addEventListener('scroll', forget, { passive: true });
    return function () {
      done();
      window.removeEventListener('scroll', forget);
      items.forEach(function (item) {
        item.removeEventListener('pointerenter', move);
        item.removeEventListener('pointermove', move);
        item.style.removeProperty('--px');
        item.style.removeProperty('--py');
      });
    };
  };
  /* ---- end Problem ---- */

  /* ---- Services: creative strategy ---- */
  scenes.strategy = function (is) {
    var panel = $('.brief-cards');
    if (!panel) return undefined;
    var figure = panel.closest('.service__visual');
    var angle = $('.brief-card--angle', panel);
    var hook = $('.brief-card--hook', panel);
    var board = $('.brief-card--board', panel);
    var lines = $('.brief-lines', panel);
    var paths = $$('path', lines);
    var dots = $$('circle', lines);

    // Card boxes at rest: offset values ignore the drift, tilt and entrance transforms
    var box = function (el) {
      var l = el.offsetLeft, t = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight;
      return { l: l, t: t, w: w, h: h, r: l + w, b: t + h };
    };
    var dot = function (i, x, y) { dots[i].setAttribute('cx', x); dots[i].setAttribute('cy', y); };

    // Both links or none: narrow panels, where the cards overlap, stay without lines
    var link = function () {
      var a = box(angle), h = box(hook), b = box(board);
      var inside = 14; // the line ends this far under a card, so drift and hover never open a gap
      var ay = a.t + a.h / 2, hy = h.t + h.h / 2, mid = (a.r + h.l) / 2;
      var x = h.l + h.w * 0.7, by = b.t + b.h * 0.3;
      var second = null;
      if (x - b.r >= 16 && by - h.b >= 24) {
        second = 'M' + x + ' ' + (h.b - inside) + 'V' + h.b + 'Q' + x + ' ' + by + ' ' + b.r + ' ' + by + 'H' + (b.r - inside);
        dot(2, x, h.b + 2);
        dot(3, b.r + 2, by);
      } else if (b.t - h.b >= 16) {
        x = (Math.max(h.l, b.l) + Math.min(h.r, b.r)) / 2;
        second = 'M' + x + ' ' + (h.b - inside) + 'V' + (b.t + inside);
        dot(2, x, h.b + 2);
        dot(3, x, b.t - 2);
      }
      // Angle to hook: side to side, or where the two nearly touch, round into the top of the hook
      var first = null;
      var turn = h.l + h.w * 0.6, ty = a.t + 18;
      if (h.l - a.r >= 16) {
        first = 'M' + (a.r - inside) + ' ' + ay + 'H' + a.r + 'C' + mid + ' ' + ay + ' ' + mid + ' ' + hy + ' ' + h.l + ' ' + hy + 'H' + (h.l + inside);
        dot(0, a.r + 2, ay);
        dot(1, h.l - 2, hy);
      } else if (turn - a.r >= 24 && h.t - ty >= 14) {
        first = 'M' + (a.r - inside) + ' ' + ty + 'H' + a.r + 'Q' + turn + ' ' + ty + ' ' + turn + ' ' + h.t + 'V' + (h.t + inside);
        dot(0, a.r + 2, ty);
        dot(1, turn, h.t - 2);
      }
      var fits = first !== null && second !== null;
      lines.classList.toggle('is-linked', fits);
      if (!fits) return;
      paths[0].setAttribute('d', first);
      paths[1].setAttribute('d', second);
    };
    link();
    ScrollTrigger.addEventListener('refresh', link);

    // Angle, then hook, then storyboard, each from its own side
    enter(figure, function (tl) {
      var frames = $$('.storyboard li', board);
      var card = function (el, prop, from, at) {
        var start = { opacity: 0 }, end = { opacity: 1, duration: 0.45 };
        start[prop] = from;
        end[prop] = '0px';
        tl.fromTo(el, start, end, at);
      };
      card(angle, '--sv-x', '-20px', 0);
      card(hook, '--sv-x', '20px', 0.18);
      card(board, '--sv-y', '20px', 0.36);
      tl.fromTo(frames, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, 0.5);
      tl.fromTo($$('.storyboard img', board), { '--sv-s': 1.08 }, { '--sv-s': 1, stagger: 0.06 }, 0.5);
      tl.fromTo(paths, { '--sv-draw': 1 }, { '--sv-draw': 0, duration: 0.45, stagger: 0.22, ease: EASE.spatial }, 0.25);
      tl.fromTo(dots, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.14 }, 0.3);
    }, 'top 75%');

    return function () {
      ScrollTrigger.removeEventListener('refresh', link);
      lines.classList.remove('is-linked');
    };
  };
  /* ---- end Services: creative strategy ---- */

  /* ---- Services: ad management ---- */
  scenes.ads = function (is) {
    var phone = $('.ad-phone');
    if (!phone) return undefined;
    var figure = phone.closest('.service__visual');
    var roas = $('.ui-card--roas-panel', figure);
    var settled = function () { phone.classList.remove('is-arriving'); };

    // The phone turns to face the visitor, the metric card follows
    var timeline = enter(figure, function (tl) {
      tl.fromTo(phone, { '--sv-y': '30px', '--sv-ry': '-8deg', opacity: 0 },
        { '--sv-y': '0px', '--sv-ry': '0deg', opacity: 1, duration: 0.9, ease: EASE.state }, 0);
      tl.fromTo(roas, { '--sv-y': '16px', opacity: 0 }, { '--sv-y': '0px', opacity: 1, duration: DUR.slow }, 0.2);
    }, 'top 75%');
    if (timeline) {
      phone.classList.add('is-arriving');
      timeline.eventCallback('onComplete', settled);
    }
    return settled;
  };
  /* ---- end Services: ad management ---- */

  /* ---- Services: ecom consulting ---- */
  scenes.consulting = function (is) {
    var list = $('.funnel__steps');
    if (!list) return undefined;
    var steps = $$('li', list);
    // iOS applies :active on a tap only when something listens for touches
    var touch = function () {};
    list.addEventListener('touchstart', touch, { passive: true });

    // The stages build up, then one signal runs down the journey and all of them rest
    enter(list.closest('.service__visual'), function (tl) {
      tl.fromTo(steps, { opacity: 0, '--sv-y': '16px', '--sv-c': 0 }, { opacity: 1, '--sv-y': '0px', duration: 0.45, stagger: 0.1 }, 0);
      tl.to(steps.slice(1), { '--sv-c': 1, duration: 0.25, stagger: 0.1, ease: EASE.state }, 0.3);
      steps.forEach(function (step, i) {
        var at = 0.9 + i * 0.3;
        var dot = $('.funnel__dot', step);
        if (dot) {
          tl.fromTo(dot, { '--sv-dot': '-2px' }, { '--sv-dot': '4px', duration: 0.18, ease: 'none', immediateRender: false }, at - 0.14);
          tl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.09, repeat: 1, yoyo: true, ease: 'none', immediateRender: false }, at - 0.14);
        }
        tl.fromTo(step, { '--sv-hl': 0 }, { '--sv-hl': 1, duration: 0.15, repeat: 1, yoyo: true, ease: EASE.state, immediateRender: false }, at);
      });
    }, 'top 75%');

    return function () { list.removeEventListener('touchstart', touch); };
  };
  /* ---- end Services: ecom consulting ---- */

  /* ---- Creator Army ---- */
  scenes.army = function (is) {
    var section = $('.army');
    var fan = $('.fan');
    if (!section || !fan) return undefined;
    var cards = $$('.fan__card', fan);
    // Cards open in pairs, the pair next to the winner first
    var pair = function (card) { return Math.abs(parseFloat(card.style.getPropertyValue('--a'))) / 10 - 1; };
    var open = function (timeline, from, duration, step, ease) {
      cards.forEach(function (card) {
        timeline.fromTo(card, { '--open': from }, { '--open': 1, duration: duration, ease: ease }, pair(card) * step);
      });
    };
    var waved = false;
    var wave = gsap.timeline({ paused: true });
    cards.forEach(function (card) {
      wave.fromTo(card, { '--glow': 0 }, { '--glow': 0.25, duration: DUR.base, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, pair(card) * 0.11);
    });
    // Hover is allowed only on the open hand
    var settle = function (progress) {
      var done = progress > 0.99;
      fan.classList.toggle('is-open', done);
      if (done && !waved) { waved = true; wave.play(); }
    };

    if (is.desktop) {
      // Tied to the scroll, not pinned. Complete once the section has reached the header,
      // which is also where the link to #creator-army lands.
      var header = $('[data-header]');
      var timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 45%',                    // the folded stack is just coming into view
          end: function () { return 'top ' + ((header ? header.offsetHeight : 80) + 8) + 'px'; },
          scrub: 0.5,
          invalidateOnRefresh: true,
          // Loaded or jumped below the scene: the hand is already open, no wave
          onRefresh: function (self) {
            if (self.progress > 0.99) { waved = true; fan.classList.add('is-open'); }
          }
        }
      });
      open(timeline, 0.14, 0.6, 0.12, 'power2.inOut');
      timeline.eventCallback('onUpdate', function () { settle(timeline.progress()); });
    } else {
      var reveal = enter(fan, function (tl) { open(tl, 0.24, 0.8, 0.14, EASE.state); }, 'top 55%');
      if (reveal) reveal.eventCallback('onComplete', function () { settle(1); });
      else { waved = true; fan.classList.add('is-open'); }
    }

    // One beat on the Winner label as it comes into view
    var label = $('.winner-pill', fan);
    enter(label, function (tl) {
      tl.to(label, { scale: 1.12, duration: DUR.base, ease: EASE.state, delay: 0.15, yoyo: true, repeat: 1 })
        .set(label, { clearProps: 'transform' });
    }, 'top 88%');

    // The two pilot figures rise once. No counting: they are targets.
    $$('.army__stats .number').forEach(function (number, i) {
      if (number.getBoundingClientRect().top < window.innerHeight) return;
      ScrollTrigger.create({
        trigger: number,
        start: 'top 92%',
        once: true,
        onEnter: function () { if (number.getBoundingClientRect().bottom > 0) Seba.riseLines(number, i * 90); }
      });
    });

    // Background lags a little behind the page
    section.style.setProperty('--bg-over', '48px');
    gsap.fromTo($('.army__bg'), { '--bg-y': '-48px' }, {
      '--bg-y': '48px',
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
    });

    return function () {
      wave.kill();
      fan.classList.remove('is-open');
      section.style.removeProperty('--bg-over');
    };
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
    var ring = $('.loop__ring');
    if (!ring) return undefined;
    var arcs = $$('.loop__arc', ring);
    var arrows = $$('.loop__arrow', ring);
    var nodes = $$('.loop__node', ring);
    var steps = $$('.step');
    var marker = $('.loop__marker', ring);
    var mark = $('image', ring);
    var TRACE = 1.4;                       // seconds once around the ring
    var SHARE = [0, 0.375, 0.75, 1];       // where each arc starts, as a share of the circle

    enter(ring, function (tl) {
      gsap.set(arcs, { visibility: 'hidden', attr: { 'stroke-dasharray': '1 2', 'stroke-dashoffset': 1 } });
      gsap.set(arrows, { opacity: 0 });
      gsap.set(mark, { opacity: 0, scale: 0.92, transformOrigin: '50% 50%' });

      // The marker rides on the drawing head, clockwise from node 1 (-135deg)
      var head = { at: 0 };
      tl.set(marker, { opacity: 1 }, 0.001)
        .to(head, {
          at: 1,
          duration: TRACE,
          ease: 'none',
          onUpdate: function () {
            var angle = (head.at * 360 - 135) * Math.PI / 180;
            marker.setAttribute('cx', (200 + 180 * Math.cos(angle)).toFixed(2));
            marker.setAttribute('cy', (200 + 180 * Math.sin(angle)).toFixed(2));
          }
        }, 0)
        .to(marker, { opacity: 0, duration: DUR.base, ease: 'none' }, TRACE);

      arcs.forEach(function (arc, i) {
        var at = SHARE[i] * TRACE;
        // Shown only from its turn on, so the round caps leave no dots before
        tl.set(arc, { visibility: 'visible' }, at + 0.001)
          .to(arc, { attr: { 'stroke-dashoffset': 0 }, duration: (SHARE[i + 1] - SHARE[i]) * TRACE, ease: 'none' }, at);
      });
      [0.1875, 0.5625, 0.875].forEach(function (share, i) {
        tl.to(arrows[i], { opacity: 1, duration: DUR.fast, ease: 'none' }, share * TRACE);
      });

      // Each stage answers as the head reaches its node
      var pulse = { scale: 1.08, duration: 0.22, ease: 'power1.inOut', yoyo: true, repeat: 1 };
      steps.forEach(function (step, i) {
        var title = $('.title', step);
        var centre = $('circle', nodes[i]);
        var at = SHARE[i] * TRACE;
        // The title grows away from its aligned edge (right for steps 1 and 3 on wide screens)
        gsap.set(title, { transformOrigin: is.desktop && i !== 1 ? '100% 50%' : '0% 50%' });
        tl.to(nodes[i], Object.assign({ svgOrigin: centre.getAttribute('cx') + ' ' + centre.getAttribute('cy') }, pulse), at)
          .to(title, Object.assign({}, pulse), at);
      });

      tl.to(mark, { opacity: 1, scale: 1, duration: DUR.slow, ease: EASE.state }, TRACE - 0.2)
        .set(steps.map(function (step) { return $('.title', step); }), { clearProps: 'transform,transformOrigin' })
        .add(function () {
          arcs.forEach(function (arc) {
            arc.removeAttribute('stroke-dasharray');
            arc.removeAttribute('stroke-dashoffset');
            arc.style.removeProperty('visibility');
          });
        });
    }, 'center 70%');

    // Pick a step or its node: its arc stays, the others step back. Mouse hovers, touch taps.
    // The information is all in the text, so the list items are not made into controls.
    var picked = 0;
    var offs = [];
    var show = function (n) {
      picked = n;
      if (n) ring.setAttribute('data-arc', n);
      else ring.removeAttribute('data-arc');
    };
    var on = function (el, type, fn) {
      el.addEventListener(type, fn);
      offs.push(function () { el.removeEventListener(type, fn); });
    };
    steps.concat(nodes).forEach(function (el, index) {
      var n = index % 3 + 1;
      on(el, 'pointerenter', function (event) { if (event.pointerType === 'mouse') show(n); });
      on(el, 'pointerleave', function (event) { if (event.pointerType === 'mouse') show(0); });
      var touched = false;
      on(el, 'pointerdown', function (event) { touched = event.pointerType !== 'mouse'; });
      on(el, 'click', function () { if (touched) show(picked === n ? 0 : n); });
    });

    return function () {
      offs.forEach(function (off) { off(); });
      show(0);
      marker.setAttribute('cx', '72.7');
      marker.setAttribute('cy', '72.7');
    };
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
      timer = setTimeout(function () { ScrollTrigger.refresh(true); }, 400);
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

  // Smooth scrolling for links on the page starts after the first measuring
  var measured = function () {
    ScrollTrigger.removeEventListener('refresh', measured);
    setTimeout(function () { document.documentElement.classList.add('is-loaded'); }, 300);
  };
  ScrollTrigger.addEventListener('refresh', measured);

  // refresh(true) waits until nobody is scrolling, otherwise it would stop a smooth scroll half way.
  // Section heights settle after the fonts and images have loaded
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(true); });
})();
