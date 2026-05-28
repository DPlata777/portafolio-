document.addEventListener('DOMContentLoaded', () => {
  setupMobileNav();
  setupActiveNavLink();
  setYear();
  loadWeather();
  initAOS();
  renderIcons();
});

// Renderiza todos los <i data-lucide="nombre"> como SVGs reales
function renderIcons() {
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function setupMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('nav-menu');
  if (!hamburger || !menu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    menu.classList.toggle('open');
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      menu.classList.remove('open');
    });
  });
}

function setupActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path) link.classList.add('active');
  });
}

function setYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// Hecho con IA: integración con la API pública de Open-Meteo (sin API key)
async function loadWeather() {
  const widget = document.getElementById('weather-widget');
  if (!widget) return;

  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=6.25&longitude=-75.56&current_weather=true';
    const res = await fetch(url);
    if (!res.ok) throw new Error('weather fetch failed');
    const data = await res.json();
    const temp = Math.round(data.current_weather.temperature);
    const code = data.current_weather.weathercode;
    const icon = mapWeatherIcon(code);
    widget.innerHTML = `${icon} ${temp}°C · Medellín`;
  } catch (e) {
    widget.innerHTML = '🌤️ Medellín';
  }
}

function mapWeatherIcon(code) {
  if (code === 0) return '☀️';
  if ([1, 2, 3].includes(code)) return '🌤️';
  if ([45, 48].includes(code)) return '🌫️';
  if (code >= 51 && code <= 67) return '🌦️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 95) return '⛈️';
  return '🌤️';
}

function initAOS() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 700,
      easing: 'ease-out',
      once: true,
      offset: 60
    });
  }
}
