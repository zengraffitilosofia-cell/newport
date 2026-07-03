// contact-panel.js — Lógica del panel de contacto tipo drawer.
// Mismo patrón de apertura/cierre que js/menu-drawer.js (openPanel/closePanel,
// toggle de is-open, aria-hidden/aria-expanded).

(function () {
  var trigger = document.querySelector('.site-header__cta');
  var overlay = document.getElementById('contact-overlay');
  var closeBtn = document.querySelector('.contact-panel__close');
  var form = document.getElementById('contact-form');
  if (!trigger || !overlay) return;

  function openPanel() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    // Avisa a otros paneles (p. ej. menu-drawer.js) para que se cierren
    // si estuvieran abiertos, y así no coincidan dos paneles a la vez.
    document.dispatchEvent(new CustomEvent('panel:opened', { detail: { source: 'contact' } }));
  }

  function closePanel() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
  }

  trigger.addEventListener('click', function (event) {
    event.preventDefault(); // el href="#" es solo un placeholder, no debe navegar
    openPanel();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closePanel);
  }

  // Clic en el overlay (fuera del panel) también cierra
  overlay.addEventListener('click', function (event) {
    if (event.target === overlay) {
      closePanel();
    }
  });

  // Si se abre otro panel (p. ej. el menú), cerrar este.
  document.addEventListener('panel:opened', function (event) {
    if (event.detail.source !== 'contact' && overlay.classList.contains('is-open')) {
      closePanel();
    }
  });

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var data = {};
      Array.prototype.forEach.call(new FormData(form), function (entry) {
        data[entry[0]] = entry[1];
      });
      // TODO: todavía no hay backend de contacto. Sustituir este console.log()
      // por el envío real (fetch/POST a un endpoint) en cuanto exista.
      console.log(data);
    });
  }
})();
