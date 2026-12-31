/* Seba Agency · site script (shared by the redesigned pages)
   Small jobs, no libraries:
   1. Header: white after the page scrolls, reading progress, section in view.
   2. Mobile menu opens and closes (button, links, Escape, wide screens).
   3. Scroll reveal: blocks settle as they enter the window. Never hides content.
   4. Founder video: click-to-load in a dialog. Nothing from YouTube is
      requested before the visitor clicks play. The iframe is removed on close.
   5. Buttons: fill from the pointer, label leans towards it (mouse only).
   6. Logo belt: endless loop under the fixed label. Static list under reduced motion.
   7. Looping motion: stops off screen and with the pause button.
   8. Back to top.
   Homepage scenes live in js/motion.js (GSAP).
   Every job checks that its elements exist, so the file is safe on any page. */

(function () {
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-menu]');
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var onChange = function (query, fn) {
    if (query.addEventListener) query.addEventListener('change', fn);
    else if (query.addListener) query.addListener(fn);
  };

  // Smooth scrolling for links on the page, only once loading and the first measuring are over
  // (measuring stops a running scroll). On the homepage js/motion.js does it, the timer is the fallback.
  var ready = function () {
    setTimeout(function () { root.classList.add('is-loaded'); }, window.SebaScenes ? 8000 : 100);
  };
  if (document.readyState === 'complete') ready();
  else window.addEventListener('load', ready);

  // 1. Sticky header state, reading progress, section in view
  if (header) {
    var spyLinks = header.querySelectorAll('.site-nav a[href^="/#"]');
    var spy = [];
    if (location.pathname === '/' || location.pathname === '/index.html') {
      spyLinks.forEach(function (link) {
        var section = document.getElementById(link.hash.slice(1));
        if (section) spy.push({ link: link, section: section });
      });
    }
    var progress = null;
    if (spy.length) {
      progress = document.createElement('span');
      progress.className = 'site-header__progress';
      progress.setAttribute('aria-hidden', 'true');
      header.appendChild(progress);
    }
    var queued = false;
    var updateHeader = function () {
      queued = false;
      var y = window.scrollY;
      var range = progress ? root.scrollHeight - window.innerHeight : 0;
      header.classList.toggle('is-scrolled', y > 24);
      if (progress) progress.style.transform = 'scaleX(' + (range > 0 ? Math.min(1, y / range) : 0) + ')';
    };
    updateHeader();
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(updateHeader); }
    }, { passive: true });

    // The section that crosses a line at 40 % of the window is the current one
    if (spy.length && 'IntersectionObserver' in window) {
      var spyObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          spy.forEach(function (item) {
            if (item.section !== entry.target) return;
            if (entry.isIntersecting) item.link.setAttribute('aria-current', 'location');
            else item.link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-40% 0px -59.9% 0px' });
      spy.forEach(function (item) { spyObserver.observe(item.section); });
    }
  }

  // 2. Mobile menu
  if (header && toggle && menu) {
    var isOpen = false;
    var closing = 0;
    // Everything behind the open menu is inert, so the focus stays in header and menu
    var behind = document.querySelectorAll('body > main, body > footer, body > .skip-link');
    var setMenu = function (open) {
      isOpen = open;
      clearTimeout(closing);
      if (open) {
        menu.hidden = false;
        void menu.offsetWidth; // start the transition from the closed state
      } else {
        closing = setTimeout(function () { menu.hidden = true; }, calm.matches ? 0 : 220);
      }
      toggle.setAttribute('aria-expanded', String(open));
      header.classList.toggle('is-open', open);
      behind.forEach(function (el) { el.inert = open; });
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () {
      setMenu(!isOpen);
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) {
        setMenu(false);
        toggle.focus();
      }
    });
    // The menu is only for small screens: close it if the window grows
    var wide = window.matchMedia('(min-width: 961px)');
    onChange(wide, function (event) { if (event.matches && isOpen) setMenu(false); });
  }

  // 3. Scroll reveal. Only blocks below the window wait, everything else is left alone.
  // Without JS, without IntersectionObserver or with reduced motion nothing waits.
  if ('IntersectionObserver' in window && !calm.matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var above = entry.boundingClientRect.top < 0;
        if (entry.isIntersecting || above) {
          entry.target.classList.remove('is-waiting');
          observer.unobserve(entry.target);
        } else {
          entry.target.classList.add('is-waiting');
        }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { observer.observe(el); });
  }

  // 4. Founder video dialog (privacy: the YouTube iframe is created on click only)
  var box = document.getElementById('yt-founder');
  var dialog = document.getElementById('founder-dialog');
  if (box && dialog && typeof dialog.showModal === 'function') {
    var play = box.querySelector('.yt-load');
    var frame = dialog.querySelector('[data-dialog-frame]');
    var closeBtn = dialog.querySelector('[data-dialog-close]');

    var openVideo = function () {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-video-id') + '?autoplay=1&rel=0';
      iframe.title = box.getAttribute('data-video-title') || 'Founder message';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.appendChild(iframe);
      document.documentElement.classList.add('is-modal');
      dialog.showModal();
      closeBtn.focus();
    };

    if (play) play.addEventListener('click', openVideo);
    closeBtn.addEventListener('click', function () { dialog.close(); });
    // Click on the dark backdrop (outside the video) closes too
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    // Runs for button, Escape and backdrop: stop the video, give focus back
    dialog.addEventListener('close', function () {
      frame.textContent = '';
      document.documentElement.classList.remove('is-modal');
      if (play) play.focus();
    });
  }

  // 5. Buttons. The label gets its own element, so it can move while the button stands still.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn').forEach(function (btn) {
      if (btn.querySelector('iframe, .btn__label')) return;
      var label = document.createElement('span');
      label.className = 'btn__label';
      while (btn.firstChild) label.appendChild(btn.firstChild);
      btn.appendChild(label);

      var rect = null;
      btn.addEventListener('pointerenter', function (event) {
        rect = btn.getBoundingClientRect();
        btn.style.setProperty('--bx', (event.clientX - rect.left) + 'px');
        btn.style.setProperty('--by', (event.clientY - rect.top) + 'px');
      });
      btn.addEventListener('pointermove', function (event) {
        if (!rect || calm.matches) return;
        label.style.setProperty('--lx', ((event.clientX - rect.left) / rect.width - 0.5) * 8 + 'px');
        label.style.setProperty('--ly', ((event.clientY - rect.top) / rect.height - 0.5) * 5 + 'px');
      });
      btn.addEventListener('pointerleave', function () {
        rect = null;
        label.style.setProperty('--lx', '0px');
        label.style.setProperty('--ly', '0px');
      });
    });
  }

  // 6. Logo belt. The list is repeated often enough to fill the widest window, then the track
  // moves by exactly one list width per loop, so the restart cannot be seen.
  var belt = document.querySelector('[data-belt]');
  var beltRun = null;
  if (belt && typeof belt.animate === 'function' && 'ResizeObserver' in window) {
    var track = belt.querySelector('.logos__track');
    var group = belt.querySelector('.logos__list');
    var SPEED = 45; // px per second
    var beltWidth = 0;
    var beltPad = 0;
    var beltSeen = false;

    var playBelt = function () {
      if (!beltRun) return;
      if (beltSeen && !root.classList.contains('motion-paused')) beltRun.play();
      else beltRun.pause();
    };
    var measureBelt = function () {
      if (!belt.classList.contains('is-belt')) return;
      var width = group.getBoundingClientRect().width;
      if (!width) return;
      // Whole pixels only: a fraction would shift the copies slightly and show at the restart
      if (width % 1 > 0.01) {
        beltPad = (beltPad + Math.ceil(width) - width) % 1;
        track.style.setProperty('--belt-pad', beltPad + 'px');
        width = Math.round(group.getBoundingClientRect().width);
      }
      var need = Math.ceil(belt.clientWidth / width) + 1;
      while (track.children.length < need) {
        var copy = group.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
        track.appendChild(copy);
      }
      if (Math.abs(width - beltWidth) < 0.5 && beltRun) return;
      // Keep the position in the loop when the width changes
      var at = beltRun ? (beltRun.effect.getComputedTiming().progress || 0) : 0;
      if (beltRun) beltRun.cancel();
      beltWidth = width;
      var time = width / SPEED * 1000;
      beltRun = track.animate(
        [{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(' + -width + 'px, 0, 0)' }],
        { duration: time, iterations: Infinity, easing: 'linear' }
      );
      beltRun.currentTime = at * time;
      playBelt();
    };
    var setBelt = function () {
      var on = !calm.matches;
      belt.classList.toggle('is-belt', on);
      if (on) {
        // The belt brings every logo into view soon, so load them all, but after the first view
        var loadLogos = function () { group.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; }); };
        if (document.readyState === 'complete') loadLogos();
        else window.addEventListener('load', loadLogos, { once: true });
        measureBelt();
      } else {
        if (beltRun) beltRun.cancel();
        beltRun = null;
        beltWidth = 0;
        while (track.children.length > 1) track.removeChild(track.lastChild);
      }
    };
    setBelt();
    onChange(calm, setBelt);
    var beltSize = new ResizeObserver(measureBelt);
    beltSize.observe(group);
    beltSize.observe(belt);
    new IntersectionObserver(function (entries) {
      beltSeen = entries[entries.length - 1].isIntersecting;
      playBelt();
    }).observe(belt);
  }

  // 7. Looping motion stops off screen, and everywhere with the pause button
  if ('IntersectionObserver' in window) {
    var offscreen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle('is-off', !entry.isIntersecting); });
    });
    document.querySelectorAll('main > section').forEach(function (el) {
      if (el.querySelector('.ambient, .float')) offscreen.observe(el);
    });
  }
  var motionToggle = document.querySelector('[data-motion-toggle]');
  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      var paused = root.classList.toggle('motion-paused');
      motionToggle.setAttribute('aria-label', paused ? 'Play animations' : 'Pause animations');
      if (playBelt) playBelt();
    });
  }

  // 8. Back to top: scroll, and move the focus so the keyboard continues from there
  var toTop = document.querySelector('[data-to-top]');
  if (toTop) {
    toTop.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
      var first = document.querySelector('.site-header__logo');
      if (first) first.focus({ preventScroll: true });
    });
  }

  // Shared with js/motion.js
  window.Seba = {
    calm: calm,
    /* Line mask reveal. Words are wrapped only while they rise, so wrapping, text and
       semantics stay as they are; the original nodes come back at the end. */
    riseLines: function (el, delay) {
      if (calm.matches || el.dataset.rising) return;
      el.dataset.rising = '1';
      var original = Array.prototype.slice.call(el.childNodes);
      var words = [];
      var wrap = function (node, parent) {
        if (node.nodeType === 3) {
          node.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(' ')); return; }
            var mask = document.createElement('span');
            var inner = document.createElement('span');
            mask.className = 'line-mask';
            inner.textContent = part;
            mask.appendChild(inner);
            parent.appendChild(mask);
            words.push(mask);
          });
        } else {
          var shell = node.cloneNode(false);
          node.childNodes.forEach(function (child) { wrap(child, shell); });
          parent.appendChild(shell);
        }
      };
      var masked = document.createDocumentFragment();
      original.forEach(function (node) { wrap(node, masked); });
      el.textContent = '';
      el.appendChild(masked);
      if (delay) el.style.setProperty('--mask-delay', delay + 'ms');
      var line = -1;
      var last = null;
      var tops = words.map(function (word) { return word.offsetTop; });
      words.forEach(function (word, i) {
        if (last === null || Math.abs(tops[i] - last) > 4) { line += 1; last = tops[i]; }
        word.firstChild.style.setProperty('--line', line);
      });
      setTimeout(function () {
        el.textContent = '';
        original.forEach(function (node) { el.appendChild(node); });
        el.style.removeProperty('--mask-delay');
      }, (delay || 0) + line * 90 + 850);
    }
  };
})();
