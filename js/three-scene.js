// Escena de fondo del hero con Three.js
// Hecho con IA: campo de partículas con interacción de mouse y respuesta al tema actual

(function initHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.z = 50;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);

  // Genera un campo de partículas pseudoaleatorias dentro de un cubo
  const particleCount = 600;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 120;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: getAccentColor(),
    size: 0.6,
    transparent: true,
    opacity: 0.8
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // Interacción con el mouse
  const mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Loop de render
  function animate() {
    points.rotation.y += 0.0015;
    points.rotation.x += 0.0008;
    // suavemente desplaza la cámara según mouse
    camera.position.x += (mouse.x * 8 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 8 - camera.position.y) * 0.03;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // Adaptar al cambio de tamaño
  window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  });

  // Cambia el color de las partículas cuando se cambia el tema
  const observer = new MutationObserver(() => {
    material.color = new THREE.Color(getAccentColor());
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function getAccentColor() {
    const c = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
    return c || '#0066ff';
  }
})();
