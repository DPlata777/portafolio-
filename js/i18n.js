const I18N_KEY = 'portfolio-lang';
const DEFAULT_LANG = 'es';
const LANG_CYCLE = ['es', 'en', 'ja'];
const LANG_LABEL = { es: 'ES', en: 'EN', ja: '日本' };

function getCurrentLang() {
  return localStorage.getItem(I18N_KEY) || DEFAULT_LANG;
}

function setLang(lang) {
  if (!translations[lang]) return;
  localStorage.setItem(I18N_KEY, lang);
  applyTranslations(lang);
  document.documentElement.lang = lang;
  updateLangButton(lang);
}

// Hecho con IA: aplicación dinámica de traducciones recorriendo nodos con data-i18n
function applyTranslations(lang) {
  const dict = translations[lang];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) {
      el.placeholder = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (dict[key] !== undefined) {
      el.title = dict[key];
    }
  });
}

// El botón muestra el SIGUIENTE idioma del ciclo, no el actual
function updateLangButton(lang) {
  const btn = document.getElementById('lang-toggle');
  if (!btn) return;
  const idx = LANG_CYCLE.indexOf(lang);
  const next = LANG_CYCLE[(idx + 1) % LANG_CYCLE.length];
  btn.textContent = LANG_LABEL[next];
  btn.setAttribute('aria-label', 'Cambiar idioma');
}

function toggleLang() {
  const current = getCurrentLang();
  const idx = LANG_CYCLE.indexOf(current);
  const next = LANG_CYCLE[(idx + 1) % LANG_CYCLE.length];
  setLang(next);
}

document.addEventListener('DOMContentLoaded', () => {
  setLang(getCurrentLang());

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', toggleLang);
  }
});

function t(key) {
  const lang = getCurrentLang();
  return translations[lang]?.[key] || key;
}
