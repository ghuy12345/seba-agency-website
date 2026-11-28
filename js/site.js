/* Seba Agency · site script (shared by the redesigned pages)
   Small jobs, no libraries:
   1. Header turns white after the page scrolls.
   2. Mobile menu opens and closes (button, links, Escape, wide screens).
   3. Section content fades in once it scrolls into view.
   4. Founder video: click-to-load in a dialog. Nothing from YouTube is
      requested before the visitor clicks play. The iframe is removed on close.
   Every job checks that its elements exist, so the file is safe on any page. */

(function () {
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.querySelector('[data-menu]');

  // 1. Sticky header state
  if (header) {
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  // 2. Mobile menu
  if (header && toggle && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      header.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () {
      setMenu(menu.hidden);
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
    // The menu is only for small screens: close it if the window grows
    var wide = window.matchMedia('(min-width: 961px)');
    var onWide = function (event) { if (event.matches && !menu.hidden) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  // 3. Scroll reveal (CSS turns it off under prefers-reduced-motion)
  var items = document.querySelectorAll('[data-reveal]');
  if (items.length) {
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      items.forEach(function (el) { observer.observe(el); });
    }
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
})();
