// main.js — Punto de entrada principal, inicializa el resto de módulos JS

document.addEventListener('DOMContentLoaded', function () {
  var lenis = null;
  if (typeof createLenisScroll === 'function') {
    lenis = createLenisScroll();
  }

  // El scroll de esta página es virtual (transform en .page, ver
  // js/lenis-setup.js): el scroll nativo del navegador no se mueve, así
  // que ScrollTrigger necesita un proxy que lea la posición de Lenis en
  // vez de window.scrollY para calcular sus triggers correctamente.
  if (lenis && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.scrollerProxy(window, {
      scrollTop: function (value) {
        if (arguments.length) {
          lenis.scrollTo(value, { immediate: true });
        }
        return lenis.scroll || 0;
      },
      getBoundingClientRect: function () {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      }
    });

    lenis.on('scroll', ScrollTrigger.update);
  }

  function initTextReveal() {
    // Se espera a que la tipografía definitiva esté cargada antes de
    // dividir en líneas: si se mide con la fuente de sistema de fallback,
    // los saltos de línea (y por tanto las líneas reveladas) no coinciden
    // con el resultado final una vez carga General Sans / Instrument Serif.
    if (typeof revealLinesOnScroll === 'function') {
      revealLinesOnScroll(document.querySelector('.hero__headline'));
      revealLinesOnScroll(document.querySelector('.statement__text'));
    }

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initTextReveal);
  } else {
    initTextReveal();
  }

  // hero-3d.js puede cambiar la altura de .hero al montar el canvas (o su
  // fallback estático en móvil): recalcular ScrollTrigger cuando termine,
  // por si eso desincronizó los triggers calculados antes de eso.
  document.addEventListener('hero3d:ready', function () {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });
});
