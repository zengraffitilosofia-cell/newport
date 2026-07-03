// lenis-setup.js — Configuración del scroll suave (Lenis) tipo virtual-scroll.
// En vez de dejar que el navegador haga scroll nativo visible, .page permanece
// position: fixed (ver css/layout.css) y se traslada con transform: translateY()
// en sincronía con el valor de scroll (suavizado) que expone Lenis.

function createLenisScroll() {
  if (typeof Lenis === 'undefined') {
    // Lenis no cargó (p. ej. falló el CDN): nunca dejar la página sin scroll.
    // html.no-js-scroll devuelve .page a position: static (ver css/layout.css).
    document.documentElement.classList.add('no-js-scroll');
    return null;
  }

  var page = document.getElementById('page');
  var spacer = document.getElementById('page-scroll-spacer');
  var menuPanel = document.getElementById('menu-panel');
  if (!page) return null;

  function updateSpacerHeight() {
    if (spacer) {
      spacer.style.height = page.getBoundingClientRect().height + 'px';
    }
  }
  updateSpacerHeight();
  window.addEventListener('resize', updateSpacerHeight);

  var lenis = new Lenis({
    duration: 1.2,
    easing: function (t) {
      return Math.min(1, 1.001 - Math.pow(2, -10 * t));
    }
  });

  lenis.on('scroll', function (e) {
    page.style.transform = 'translate3d(0, ' + -e.scroll + 'px, 0)';
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // El scroll (Lenis) se bloquea mientras el menú-drawer o el panel de
  // contacto están abiertos, para que el usuario no pueda mover el fondo
  // con alguno de los dos encima. Un único observer/lock compartido para
  // ambos, para que no haya dos sistemas de scroll-lock pisándose.
  var contactOverlay = document.getElementById('contact-overlay');
  var scrollLockTargets = [menuPanel, contactOverlay].filter(Boolean);

  if (scrollLockTargets.length > 0) {
    var isAnyPanelOpen = function () {
      return scrollLockTargets.some(function (el) {
        return el.classList.contains('is-open');
      });
    };

    var wasLocked = isAnyPanelOpen();
    var observer = new MutationObserver(function () {
      var isLocked = isAnyPanelOpen();
      if (isLocked === wasLocked) return;
      wasLocked = isLocked;
      if (isLocked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    scrollLockTargets.forEach(function (el) {
      observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  return lenis;
}

window.createLenisScroll = createLenisScroll;
