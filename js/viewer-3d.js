// Hecho con IA: visor 3D interactivo con Three.js + FBXLoader
// Carga modelos .fbx exportados desde Blender, con rotación y zoom por mouse o touch

let viewer3DState = null;

function initViewer3D(modelPath) {
  const container = document.getElementById('viewer-3d-canvas');
  if (!container || typeof THREE === 'undefined') return;

  container.innerHTML = '<div class="viewer-3d-loading">Cargando modelo 3D...</div>';

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.01, 10000);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;

  // Iluminación de 3 puntos para que los modelos se vean sin importar sus materiales
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(5, 10, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x88aaff, 0.6);
  fillLight.position.set(-5, 3, -5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff8866, 0.45);
  rimLight.position.set(0, -3, -8);
  scene.add(rimLight);

  // Variables de control de cámara orbital
  let rotation, distance, baseDistance, modelRef;

  const loader = new THREE.FBXLoader();
  loader.load(
    modelPath,
    (model) => {
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
      addOverlayUI(container);

      // Si el modelo viene sin materiales, le aplica uno PBR neutro
      model.traverse((child) => {
        if (child.isMesh) {
          if (!child.material || (Array.isArray(child.material) && child.material.length === 0)) {
            child.material = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.6, metalness: 0.1 });
          }
        }
      });

      // Hecho con IA: encuadre robusto que funciona incluso si el modelo viene
      // con vértices lejos del origen o con escalas extrañas exportadas desde Blender.
      // Estrategia: envolver en un Group, normalizar a un tamaño estándar, y centrar.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);

      // Normaliza el tamaño del modelo a 2 unidades sin importar su escala original
      const normalizeScale = maxDim > 0 ? 2 / maxDim : 1;
      model.scale.multiplyScalar(normalizeScale);

      // Recentra el modelo dentro de un Group para que el centro del bbox quede en (0,0,0)
      const wrapper = new THREE.Group();
      model.position.set(
        -center.x * normalizeScale,
        -center.y * normalizeScale,
        -center.z * normalizeScale
      );
      wrapper.add(model);
      scene.add(wrapper);

      // Cámara dimensionada para ver bien un modelo de 2 unidades de tamaño máximo
      const fov = camera.fov * (Math.PI / 180);
      const fitDistance = 2 / (2 * Math.tan(fov / 2));

      baseDistance = fitDistance * 1.6;
      distance = baseDistance;
      rotation = { x: 0.15, y: 0.6 };

      modelRef = wrapper;

      setupControls(camera, renderer.domElement);
      updateCamera(camera);
      animate();
    },
    (xhr) => {
      if (xhr.lengthComputable) {
        const percent = Math.round((xhr.loaded / xhr.total) * 100);
        const loaderEl = container.querySelector('.viewer-3d-loading');
        if (loaderEl) loaderEl.textContent = `Cargando modelo 3D... ${percent}%`;
      }
    },
    (error) => {
      console.error('Error cargando modelo 3D:', error);
      container.innerHTML = `
        <div class="viewer-3d-error">
          <span>🧊</span>
          <p>No se pudo cargar el modelo.</p>
          <p style="font-size:0.75rem;color:#888;margin-top:0.5rem;">
            <code>${modelPath}</code>
          </p>
        </div>
      `;
    }
  );

  let frameId;
  function animate() {
    frameId = requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }

  // UI superpuesta con botón de reset cámara
  function addOverlayUI(container) {
    const resetBtn = document.createElement('button');
    resetBtn.className = 'viewer-3d-reset';
    resetBtn.innerHTML = '↺ Reset vista';
    resetBtn.addEventListener('click', () => {
      rotation = { x: 0.15, y: 0.6 };
      distance = baseDistance;
      updateCamera(camera);
    });
    container.appendChild(resetBtn);
  }

  let isDragging = false;
  let prev = { x: 0, y: 0 };

  function setupControls(cam, canvas) {
    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      prev.x = e.clientX;
      prev.y = e.clientY;
    });

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    function onMouseMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      rotation.y += dx * 0.01;
      rotation.x += dy * 0.01;
      rotation.x = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, rotation.x));
      updateCamera(cam);
      prev.x = e.clientX;
      prev.y = e.clientY;
    }

    function onMouseUp() { isDragging = false; }

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      distance += e.deltaY * baseDistance * 0.001;
      distance = Math.max(baseDistance * 0.3, Math.min(baseDistance * 3, distance));
      updateCamera(cam);
    }, { passive: false });

    // Soporte táctil para móvil
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prev.x = e.touches[0].clientX;
        prev.y = e.touches[0].clientY;
      }
    });

    canvas.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - prev.x;
      const dy = e.touches[0].clientY - prev.y;
      rotation.y += dx * 0.01;
      rotation.x += dy * 0.01;
      rotation.x = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, rotation.x));
      updateCamera(cam);
      prev.x = e.touches[0].clientX;
      prev.y = e.touches[0].clientY;
    }, { passive: true });

    canvas.addEventListener('touchend', () => { isDragging = false; });

    viewer3DState && (viewer3DState.mouseMove = onMouseMove);
    viewer3DState && (viewer3DState.mouseUp = onMouseUp);
  }

  function updateCamera(cam) {
    cam.position.x = distance * Math.sin(rotation.y) * Math.cos(rotation.x);
    cam.position.y = distance * Math.sin(rotation.x);
    cam.position.z = distance * Math.cos(rotation.y) * Math.cos(rotation.x);
    cam.lookAt(0, 0, 0);
  }

  const onResize = () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  viewer3DState = {
    renderer,
    scene,
    cancel: () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    }
  };
}

function destroyViewer3D() {
  if (viewer3DState) {
    viewer3DState.cancel();
    viewer3DState = null;
  }
}

// Hecho con IA: mini visor para las cards (versión simplificada, auto-rotación, sin interacción)
// Se inicializa con lazy loading vía IntersectionObserver para no cargar todos los modelos a la vez
function initMiniViewers3D() {
  const canvases = document.querySelectorAll('canvas.preview-3d');
  if (!canvases.length || typeof THREE === 'undefined') return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setupMiniViewer(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  canvases.forEach(c => observer.observe(c));
}

function setupMiniViewer(canvas) {
  const modelPath = canvas.getAttribute('data-model');
  if (!modelPath) return;

  const width = canvas.clientWidth || 320;
  const height = canvas.clientHeight || 200;
  canvas.width = width;
  canvas.height = height;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 1000);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(width, height, false);
  renderer.outputEncoding = THREE.sRGBEncoding;

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aaff, 0.5);
  rim.position.set(-3, 2, -3);
  scene.add(rim);

  const loader = new THREE.FBXLoader();
  loader.load(modelPath, (model) => {
    model.traverse((child) => {
      if (child.isMesh && (!child.material || (Array.isArray(child.material) && child.material.length === 0))) {
        child.material = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.6, metalness: 0.1 });
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const s = maxDim > 0 ? 2 / maxDim : 1;
    model.scale.multiplyScalar(s);

    const wrapper = new THREE.Group();
    model.position.set(-center.x * s, -center.y * s, -center.z * s);
    wrapper.add(model);
    scene.add(wrapper);

    const fov = camera.fov * (Math.PI / 180);
    const dist = 2 / (2 * Math.tan(fov / 2)) * 1.7;
    camera.position.set(dist * 0.6, dist * 0.3, dist * 0.9);
    camera.lookAt(0, 0, 0);

    let frame;
    (function spin() {
      wrapper.rotation.y += 0.005;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(spin);
    })();
  }, undefined, (err) => {
    console.warn('Mini visor: no se pudo cargar', modelPath, err);
  });
}
