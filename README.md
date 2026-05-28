# Portafolio · Deavid Plata

Portafolio personal multi-vista desarrollado como entrega final de la materia de Programación Web.

**Autor:** Deavid Andersson Plata Malagón
**Carrera:** Comunicación en Entretenimiento Digital
**Universidad:** Universidad de Medellín

---

## Características

- **7 vistas reales**: Inicio, Sobre mí, Habilidades, Proyectos, Servicios, Trayectoria (extra), Contacto
- **Responsive** completo: mobile / tablet / desktop con media queries
- **Tema oscuro y claro** con persistencia en `localStorage`
- **Multiidioma ES/EN** con cambio dinámico y persistencia
- **APIs públicas**: Open-Meteo (clima de Medellín en el footer) + EmailJS (formulario)
- **Librerías visuales**: Three.js (escena 3D en home), AOS (animaciones al scroll)
- **Sin frameworks**: HTML + CSS + JavaScript vanilla

---

## Estructura

```
/
├── index.html          # Home
├── about.html          # Sobre mí
├── skills.html         # Habilidades
├── projects.html       # Proyectos (galería interactiva)
├── services.html       # Servicios freelancer
├── timeline.html       # Trayectoria (vista extra)
├── contact.html        # Contacto con formulario funcional
├── css/
│   └── styles.css      # Todos los estilos
└── js/
    ├── translations.js # Diccionario ES/EN
    ├── i18n.js         # Lógica de idioma
    ├── theme.js        # Toggle de tema con localStorage
    ├── main.js         # Navbar, AOS, clima
    ├── projects.js     # Galería + player video + iframe web
    ├── three-scene.js  # Escena de partículas del home
    └── contact.js      # Formulario con EmailJS
```

---

## Cómo correrlo

Como es HTML puro, basta con abrir `index.html` en el navegador.

Para evitar problemas de CORS al cargar el clima, lo ideal es servirlo con un servidor local. Algunas opciones:

```bash
# Con Python (si está instalado)
python -m http.server 8000

# Con Node (si tienes http-server)
npx http-server

# Con VS Code: extensión "Live Server" → click derecho en index.html → Open with Live Server
```

Luego abre `http://localhost:8000` en el navegador.

---

## Configurar EmailJS (formulario funcional)

El formulario funciona con **EmailJS** para enviar correos reales sin backend.

1. Crea cuenta gratis en [https://emailjs.com](https://emailjs.com)
2. Crea un **Service** (puede ser Gmail) y anota el `Service ID`
3. Crea un **Template** con variables `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}` y anota el `Template ID`
4. Obtén tu `Public Key` desde el dashboard
5. Abre `js/contact.js` y reemplaza:

```js
const EMAILJS_CONFIG = {
  publicKey: 'TU_PUBLIC_KEY',
  serviceId: 'TU_SERVICE_ID',
  templateId: 'TU_TEMPLATE_ID'
};
```

> Si no configuras EmailJS, el formulario abrirá automáticamente el cliente de correo del usuario con los datos llenos (fallback con `mailto:`).

---

## Notas

- Las partes marcadas con `// Hecho con IA` indican secciones donde se usó asistencia de IA como herramienta de trabajo (escena Three.js, lógica de i18n con `data-i18n`, manejo del envío del formulario con fallback, etc.).
- El resto del código (estilos, estructura, contenido y arquitectura) fue diseñado a propósito por el autor.
- Los videos de los proyectos son placeholders de `samplelib.com`. Reemplázalos por tus trabajos reales en `js/projects.js`.

---

## Créditos

- [Three.js](https://threejs.org) — Escena de partículas
- [AOS](https://michalsnik.github.io/aos/) — Animaciones al scroll
- [EmailJS](https://emailjs.com) — Envío de formularios sin backend
- [Open-Meteo](https://open-meteo.com) — API del clima
- [Google Fonts](https://fonts.google.com) — Inter, Space Grotesk, JetBrains Mono
