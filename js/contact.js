const EMAILJS_CONFIG = {
  publicKey: 'TU_PUBLIC_KEY',
  serviceId: 'TU_SERVICE_ID',
  templateId: 'TU_TEMPLATE_ID'
};

const FALLBACK_EMAIL = 'anderssonpmalagon4343@gmail.com';

document.addEventListener('DOMContentLoaded', () => {
  if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.publicKey !== 'TU_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
  }

  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', handleSubmit);
});

// Hecho con IA: envío con EmailJS y fallback automático a mailto si no está configurado
async function handleSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const btn = document.getElementById('submit-btn');

  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    subject: form.subject.value.trim(),
    message: form.message.value.trim()
  };

  if (!validateForm(data)) {
    showMessage(t('contact.form.error'), 'error');
    return;
  }

  const originalText = btn.textContent;
  btn.textContent = t('contact.form.sending');
  btn.disabled = true;

  try {
    if (EMAILJS_CONFIG.publicKey === 'TU_PUBLIC_KEY') {
      const mailto = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`)}`;
      window.location.href = mailto;
      showMessage(t('contact.form.success'), 'success');
      form.reset();
    } else {
      await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
        from_name: data.name,
        from_email: data.email,
        subject: data.subject,
        message: data.message
      });
      showMessage(t('contact.form.success'), 'success');
      form.reset();
    }
  } catch (err) {
    console.error(err);
    showMessage(t('contact.form.error'), 'error');
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
}

function validateForm(data) {
  if (!data.name || data.name.length < 2) return false;
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return false;
  if (!data.subject || data.subject.length < 3) return false;
  if (!data.message || data.message.length < 10) return false;
  return true;
}

function showMessage(text, type) {
  const msg = document.getElementById('form-message');
  msg.textContent = text;
  msg.className = 'form-message ' + type;
  setTimeout(() => {
    msg.className = 'form-message';
  }, 5000);
}
