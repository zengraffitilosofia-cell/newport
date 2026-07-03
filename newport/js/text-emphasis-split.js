// text-emphasis-split.js — Divide un contenedor de texto en líneas visuales
// y las revela con GSAP + ScrollTrigger al hacer scroll (máscara con
// overflow:hidden + translateY, sin depender de SplitText).
//
// Los <em> existentes (hero__headline, statement__text) no se tocan en su
// estilo: se tratan como una única "palabra" a efectos de agrupar líneas.
//
// Fallback: si GSAP/ScrollTrigger no cargaron, la función no toca el DOM
// y el texto se queda tal cual (visible, sin transform ni opacity:0).

function revealLinesOnScroll(container) {
  if (!container) return;
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // 1. Envolver cada palabra de los nodos de texto en <span class="reveal-word">.
  //    Los elementos ya existentes (<em>) se marcan como palabra única;
  //    <br> se deja intacto (solo fuerza el salto, no hay texto que revelar).
  var topLevelNodes = Array.prototype.slice.call(container.childNodes);

  topLevelNodes.forEach(function (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      var parts = node.textContent.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (part === '') return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          var span = document.createElement('span');
          span.className = 'reveal-word';
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      container.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
      node.classList.add('reveal-word');
    }
  });

  // 2. Agrupar las palabras en líneas visuales según su posición vertical
  //    (offsetTop) una vez han hecho reflow con el ancho real del contenedor.
  var words = Array.prototype.slice.call(container.querySelectorAll('.reveal-word'));
  if (words.length === 0) return;

  var lines = [];
  var currentTop = null;
  words.forEach(function (word) {
    var top = word.offsetTop;
    if (currentTop === null || Math.abs(top - currentTop) > 2) {
      lines.push([]);
      currentTop = top;
    }
    lines[lines.length - 1].push(word);
  });

  // 3. Reconstruir el contenido: cada línea dentro de una máscara
  //    (overflow:hidden) con un span interior desplazable.
  var lineOfWord = new Map();
  lines.forEach(function (lineWords, i) {
    lineWords.forEach(function (w) { lineOfWord.set(w, i); });
  });

  var lineContainers = lines.map(function () {
    var mask = document.createElement('span');
    mask.className = 'reveal-line';
    var inner = document.createElement('span');
    inner.className = 'reveal-line__inner';
    mask.appendChild(inner);
    return { mask: mask, inner: inner };
  });

  var allNodes = Array.prototype.slice.call(container.childNodes);
  var currentLineIndex = 0;
  allNodes.forEach(function (node) {
    if (node.nodeType === Node.ELEMENT_NODE && lineOfWord.has(node)) {
      currentLineIndex = lineOfWord.get(node);
    }
    lineContainers[currentLineIndex].inner.appendChild(node);
  });

  container.innerHTML = '';
  lineContainers.forEach(function (lc) {
    container.appendChild(lc.mask);
  });

  // 4. Animar cada línea al entrar en scroll.
  var innerEls = lineContainers.map(function (lc) { return lc.inner; });

  var durationStructural = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--duration-structural')
  ) || 0.35;

  gsap.set(innerEls, { yPercent: 100, opacity: 0 });

  gsap.to(innerEls, {
    yPercent: 0,
    opacity: 1,
    duration: durationStructural * 2, // ~0.7s a partir de --duration-structural (0.35s)
    ease: 'power3.out',
    stagger: 0.08,
    scrollTrigger: {
      trigger: container,
      start: 'top 70%' // la sección entra al 30% del viewport
    }
  });
}

window.revealLinesOnScroll = revealLinesOnScroll;
