// marquee.js — Loop infinito del carrusel de logos (.marquee__track).
// La animación es pura CSS (@keyframes marquee-scroll, ver css/animations.css);
// este script solo duplica el set de items una vez (para que el salto de
// translateX(-50%) sea invisible) y calcula la duración según el nº de items.
//
// Si este script no se ejecuta, .marquee__track nunca recibe la clase
// --animated y los 6 placeholders originales quedan visibles, estáticos
// (ya lo son por CSS/HTML, no dependen de este JS para mostrarse).

(function () {
  var track = document.querySelector('.marquee__track');
  if (!track) return;

  var items = Array.prototype.slice.call(track.children);
  if (items.length === 0) return;

  // Duplicar el set completo una vez: con el contenido al 200%,
  // translateX(-50%) recorre exactamente un set y el loop no salta.
  items.forEach(function (item) {
    track.appendChild(item.cloneNode(true));
  });

  // Velocidad constante independiente del nº de logos: a más items,
  // el recorrido (0 a -50%) es más largo, así que la duración escala igual.
  var SECONDS_PER_ITEM = 2.5;
  var duration = items.length * SECONDS_PER_ITEM;

  track.style.setProperty('--marquee-duration', duration + 's');
  track.classList.add('marquee__track--animated');
})();
