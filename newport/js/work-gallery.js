// work-gallery.js — Renderiza la galería de proyectos en work.html a partir
// de data/projects.json. La misma lógica sirve tanto para el placeholder
// (array vacío) como para proyectos reales: no hay que tocar el HTML
// cuando se rellene projects.json.

(function () {
  var container = document.getElementById('work-gallery-list');
  if (!container) return;

  var PLACEHOLDER_COUNT = 3;

  function renderPlaceholderCard() {
    var article = document.createElement('article');
    article.className = 'work-card';

    var media = document.createElement('div');
    media.className = 'work-card__media asset-placeholder';
    media.textContent = 'Imagen del proyecto (dimensiones esperadas: 1600x900)';

    var body = document.createElement('div');
    body.className = 'work-card__body';

    var title = document.createElement('h2');
    title.className = 'work-card__title';
    title.textContent = '[Título del proyecto]';

    var meta = document.createElement('p');
    meta.className = 'work-card__meta';
    meta.textContent = '[Categoría]';

    body.appendChild(title);
    body.appendChild(meta);
    article.appendChild(media);
    article.appendChild(body);
    return article;
  }

  function renderProjectCard(project) {
    var article = document.createElement('article');
    article.className = 'work-card';

    var media;
    if (project.image) {
      media = document.createElement('div');
      media.className = 'work-card__media';
      var img = document.createElement('img');
      img.src = project.image;
      img.alt = project.title || '';
      img.loading = 'lazy';
      media.appendChild(img);
    } else {
      media = document.createElement('div');
      media.className = 'work-card__media asset-placeholder';
      media.textContent = 'Imagen del proyecto (dimensiones esperadas: 1600x900)';
    }

    var body = document.createElement('div');
    body.className = 'work-card__body';

    var title = document.createElement('h2');
    title.className = 'work-card__title';
    title.textContent = project.title || '';

    var meta = document.createElement('p');
    meta.className = 'work-card__meta';
    meta.textContent = [project.category, project.year].filter(Boolean).join(' — ');

    body.appendChild(title);
    body.appendChild(meta);

    if (project.url) {
      var cta = document.createElement('a');
      cta.className = 'btn btn--outline work-card__cta';
      cta.href = project.url;
      cta.textContent = 'Ver caso';
      body.appendChild(cta);
    }

    article.appendChild(media);
    article.appendChild(body);
    return article;
  }

  function renderError() {
    container.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'work-gallery__error';
    p.textContent = 'No se pudieron cargar los proyectos.';
    container.appendChild(p);
  }

  function render(projects) {
    container.innerHTML = '';

    if (!Array.isArray(projects) || projects.length === 0) {
      for (var i = 0; i < PLACEHOLDER_COUNT; i++) {
        container.appendChild(renderPlaceholderCard());
      }
      return;
    }

    projects.forEach(function (project) {
      container.appendChild(renderProjectCard(project));
    });
  }

  fetch('data/projects.json')
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(render)
    .catch(renderError);
})();
