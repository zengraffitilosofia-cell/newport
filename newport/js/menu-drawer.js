// menu-drawer.js — Lógica del menú de navegación tipo drawer

(function () {
  var hamburger = document.querySelector('.hamburger');
  var closeBtn = document.querySelector('.menu-panel__close');
  var panel = document.getElementById('menu-panel');
  if (!hamburger || !panel) return;

  function openMenu() {
    panel.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-hidden', 'false');
    // Avisa a otros paneles (p. ej. contact-panel.js) para que se cierren
    // si estuvieran abiertos, y así no coincidan dos paneles a la vez.
    document.dispatchEvent(new CustomEvent('panel:opened', { detail: { source: 'menu' } }));
  }

  function closeMenu() {
    panel.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-hidden', 'true');
  }

  hamburger.addEventListener('click', function () {
    if (panel.classList.contains('is-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  // Si se abre otro panel (p. ej. el de contacto), cerrar este.
  document.addEventListener('panel:opened', function (event) {
    if (event.detail.source !== 'menu' && panel.classList.contains('is-open')) {
      closeMenu();
    }
  });
})();
