// hero-3d.js — Base técnica de la escena Three.js r128 del hero.
// Geometría actual = placeholder neutro (Icosahedron wireframe) SOLO para
// verificar canvas / cámara / luces / RAF loop. No es el modelo definitivo.

(function () {
  var container = document.getElementById('hero-canvas');
  if (!container || typeof THREE === 'undefined') return;

  var MOBILE_BREAKPOINT = 768;
  var STATIC_BREAKPOINT = 480;
  var isMobile = window.innerWidth < MOBILE_BREAKPOINT;

  // .hero__canvas tiene una altura fija en CSS, así que montar (o no) la
  // escena no debería cambiar el layout — pero avisamos igualmente por si
  // en el futuro deja de serlo (p. ej. al cargar un modelo real más pesado).
  function notifyReady() {
    requestAnimationFrame(function () {
      document.dispatchEvent(new CustomEvent('hero3d:ready'));
    });
  }

  // Por debajo de 480px ni siquiera se monta la escena 3D (el coste de
  // WebGL no compensa en pantallas tan pequeñas/gama baja): se deja un
  // fondo estático simple con los tokens de color ya existentes.
  if (window.innerWidth < STATIC_BREAKPOINT) {
    container.classList.add('hero__canvas--static');
    notifyReady();
    return;
  }

  var accentColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent-neon')
    .trim() || '#33FF66';

  // --- Escena, cámara, renderer ---------------------------------------

  var scene = new THREE.Scene();

  var camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 5);

  var renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    alpha: true
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  // Calidad reducida por debajo de 768px: pixel ratio más bajo
  renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // --- Luces (preparadas para cuando entre un modelo con materiales reales) --

  var ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  var directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(2, 2, 3);
  scene.add(directionalLight);

  // --- Geometría placeholder --------------------------------------------
  // Detalle reducido por debajo de 768px (menos vértices que procesar).

  var geometryDetail = isMobile ? 0 : 1;
  var placeholderGeometry = new THREE.IcosahedronGeometry(1.4, geometryDetail);
  var placeholderMaterial = new THREE.MeshBasicMaterial({
    color: accentColor,
    wireframe: true
  });
  var placeholderMesh = new THREE.Mesh(placeholderGeometry, placeholderMaterial);
  scene.add(placeholderMesh);

  // --- Carga de modelo definitivo (INACTIVA) ----------------------------
  // Cuando exista un modelo final, descomentar el <script> de GLTFLoader en
  // index.html y activar la llamada a loadModel() más abajo.
  // Nota: la carga es asíncrona: si el modelo cambia la altura de .hero,
  // hay que llamar a notifyReady() dentro del callback de éxito (no aquí
  // fuera), para que ScrollTrigger se recalcule con el tamaño definitivo.
  //
  // function loadModel(path) {
  //   var loader = new THREE.GLTFLoader();
  //   loader.load(
  //     path,
  //     function (gltf) {
  //       scene.remove(placeholderMesh);
  //       scene.add(gltf.scene);
  //       notifyReady();
  //     },
  //     undefined,
  //     function (error) {
  //       console.error('hero-3d: error cargando el modelo', error);
  //     }
  //   );
  // }
  //
  // loadModel('assets/models/hero-scene.glb');

  // --- RAF loop, pausado si la pestaña no está visible -------------------

  var isTabVisible = !document.hidden;
  var rafId = null;

  document.addEventListener('visibilitychange', function () {
    isTabVisible = !document.hidden;
    if (isTabVisible && rafId === null) {
      animate();
    }
  });

  function animate() {
    if (!isTabVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);

    placeholderMesh.rotation.x += 0.002;
    placeholderMesh.rotation.y += 0.003;

    renderer.render(scene, camera);
  }

  animate();
  notifyReady();

  // --- Resize -------------------------------------------------------------

  window.addEventListener('resize', function () {
    isMobile = window.innerWidth < MOBILE_BREAKPOINT;

    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
  });
})();
