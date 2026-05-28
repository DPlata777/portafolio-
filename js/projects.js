const projects = [
  {
    id: 'p1',
    category: 'video',
    icon: 'film',
    titleKey: 'projects.p1.title',
    descKey: 'projects.p1.desc',
    tags: ['DaVinci Resolve', 'Motion Graphics', 'Storytelling'],
    interactive: 'youtube',
    media: 'r5iLiH5Wpf0'
  },
  {
    id: 'p2',
    category: 'video',
    icon: 'video',
    titleKey: 'projects.p2.title',
    descKey: 'projects.p2.desc',
    tags: ['DaVinci Resolve', 'Color Grading', 'Sound Design', 'Diálogos'],
    interactive: 'youtube',
    media: 'EFZQXJbZPhc'
  },
  {
    id: 'p3',
    category: '3d',
    icon: 'shield',
    titleKey: 'projects.p3.title',
    descKey: 'projects.p3.desc',
    tags: ['Blender', 'Hard Surface', 'Sci-Fi'],
    interactive: '3d',
    media: 'assets/models/odst-casco.fbx'
  },
  {
    id: 'p4',
    category: '3d',
    icon: 'user',
    titleKey: 'projects.p4.title',
    descKey: 'projects.p4.desc',
    tags: ['Blender', 'Character', 'Modelado'],
    interactive: '3d',
    media: 'assets/models/personaje-secundario.fbx'
  },
  {
    id: 'p5',
    category: '3d',
    icon: 'home',
    titleKey: 'projects.p5.title',
    descKey: 'projects.p5.desc',
    tags: ['Blender', 'Environment', 'Iluminación'],
    interactive: '3d',
    media: 'assets/models/habitacion-oscura.fbx'
  },
  {
    id: 'p6',
    category: 'web',
    icon: 'briefcase',
    titleKey: 'projects.p6.title',
    descKey: 'projects.p6.desc',
    tags: ['HTML', 'CSS', 'JavaScript', 'Scroll Snap', 'Responsive'],
    interactive: 'web',
    media: 'assets/web-projects/socmicol/index.html'
  },
  {
    id: 'p7',
    category: 'web',
    icon: 'map',
    titleKey: 'projects.p7.title',
    descKey: 'projects.p7.desc',
    tags: ['HTML', 'CSS', 'JavaScript', 'Leaflet.js'],
    interactive: 'web',
    media: 'assets/web-projects/mapa-gastronomico/HTML/index.html'
  }
];

let currentFilter = 'all';

// Hecho con IA: genera el thumbnail real de cada card según el tipo de proyecto
// (YouTube → API de thumbnails, Web → iframe escalado, 3D → mini visor)
function getPreviewHTML(p) {
  if (p.interactive === 'youtube') {
    return `<img class="preview-thumb" src="https://img.youtube.com/vi/${p.media}/hqdefault.jpg" alt="" loading="lazy">`;
  }
  if (p.interactive === 'web') {
    return `<iframe class="preview-iframe" src="${p.media}" scrolling="no" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>`;
  }
  if (p.interactive === '3d') {
    return `<canvas class="preview-3d" data-model="${p.media}"></canvas>`;
  }
  return '';
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const filtered = currentFilter === 'all'
    ? projects
    : projects.filter(p => p.category === currentFilter);

  grid.innerHTML = filtered.map((p, i) => `
    <article class="project-card" data-aos="fade-up" data-aos-delay="${i * 80}">
      <div class="project-media" data-project="${p.id}">
        ${getPreviewHTML(p)}
        <div class="project-media-overlay">
          <span class="project-media-icon"><i data-lucide="${p.icon}"></i></span>
        </div>
      </div>
      <div class="project-body">
        <div class="project-category">${p.category}</div>
        <h3 data-i18n="${p.titleKey}">${t(p.titleKey)}</h3>
        <p class="project-desc" data-i18n="${p.descKey}">${t(p.descKey)}</p>
        <div class="project-tags">
          ${p.tags.map(tag => `<span class="tool-chip">${tag}</span>`).join('')}
        </div>
        <div class="project-actions">
          <button class="btn btn-primary" data-project="${p.id}" data-i18n="projects.view">Ver demo</button>
        </div>
      </div>
    </article>
  `).join('');

  if (typeof applyTranslations === 'function') {
    applyTranslations(getCurrentLang());
  }
  if (typeof AOS !== 'undefined') AOS.refresh();
  if (typeof lucide !== 'undefined') lucide.createIcons();

  // Inicializa mini-visores 3D en las cards que los tienen
  if (typeof initMiniViewers3D === 'function') initMiniViewers3D();

  grid.querySelectorAll('[data-project]').forEach(el => {
    el.addEventListener('click', () => openProject(el.getAttribute('data-project')));
  });
}

function setupFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      renderProjects();
    });
  });
}

// Hecho con IA: el modal cambia su contenido según el tipo de proyecto
// (YouTube embed, iframe web interactivo o visor 3D con Three.js)
function openProject(id) {
  const project = projects.find(p => p.id === id);
  if (!project) return;

  const modal = document.getElementById('project-modal');
  const body = document.getElementById('modal-body');

  let mediaHTML = '';

  if (project.interactive === 'youtube') {
    mediaHTML = `
      <div class="modal-preview">
        <iframe class="youtube-frame"
                src="https://www.youtube.com/embed/${project.media}?rel=0"
                title="YouTube video"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen></iframe>
      </div>
      <p style="font-size:0.85rem;color:var(--color-text-muted);text-align:center;margin-top:0.75rem;">
        ¿No se reproduce?
        <a href="https://www.youtube.com/watch?v=${project.media}" target="_blank" rel="noopener"
           style="color:var(--color-accent);text-decoration:underline;">
          Abrir en YouTube ↗
        </a>
      </p>
    `;
  } else if (project.interactive === 'web') {
    mediaHTML = `
      <div class="modal-preview">
        <iframe class="web-preview" src="${project.media}" title="Preview"></iframe>
      </div>
      <p style="font-size:0.85rem;color:var(--color-text-muted);text-align:center;margin-top:0.75rem;">
        Preview interactivo · puedes navegar dentro ·
        <a href="${project.media}" target="_blank" rel="noopener"
           style="color:var(--color-accent);text-decoration:underline;">
          Abrir en nueva pestaña ↗
        </a>
      </p>
    `;
  } else if (project.interactive === '3d') {
    mediaHTML = `
      <div class="viewer-3d-wrapper">
        <div id="viewer-3d-canvas"></div>
        <div class="viewer-3d-hint">🖱️ Click y arrastra para rotar · Scroll para zoom</div>
      </div>
    `;
  } else {
    mediaHTML = `
      <div class="modal-preview" style="display:flex;align-items:center;justify-content:center;font-size:5rem;">
        ${project.icon}
      </div>
    `;
  }

  body.innerHTML = `
    <div class="project-category">${project.category}</div>
    <h2 style="margin-bottom:1rem;">${t(project.titleKey)}</h2>
    <p style="color:var(--color-text-soft);">${t(project.descKey)}</p>
    ${mediaHTML}
    <div class="project-tags" style="margin-top:1rem;">
      ${project.tags.map(tag => `<span class="tool-chip">${tag}</span>`).join('')}
    </div>
  `;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  if (project.interactive === '3d' && typeof initViewer3D === 'function') {
    initViewer3D(project.media);
  }
}

function closeModal() {
  const modal = document.getElementById('project-modal');
  modal.classList.remove('open');
  document.body.style.overflow = '';
  if (typeof destroyViewer3D === 'function') destroyViewer3D();
}

document.addEventListener('DOMContentLoaded', () => {
  renderProjects();
  setupFilters();

  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('project-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'project-modal') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});
