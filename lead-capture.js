/* Lead capture — "Get the free project challenge".
   Posts to /api/subscribe (double opt-in) and renders success + error states. */
(() => {
  'use strict';
  const forms = [...document.querySelectorAll('[data-lead-capture] form[data-lc-form]')];
  if (!forms.length) return;

  const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
  const MESSAGES = {
    invalid_email: 'That email doesn’t look right. Check it and try again.',
    rate_limited: 'Too many requests. Please wait a few minutes and try again.',
    email_unavailable: 'We couldn’t send the confirmation email right now. Please try again in a minute.',
    static_unavailable: 'Email signup isn’t available on this deployment. Try the free project challenge directly in Rover Lab instead.',
    default: 'Something went wrong. Check your connection and try again.',
  };

  const statusOf = (form) => form.querySelector('[data-lc-status]');
  const buttonOf = (form) => form.querySelector('button[type="submit"]');
  const inputOf = (form) => form.querySelector('input[name="email"]');
  const fallbackOf = (form) => form.closest('[data-lead-capture]')?.querySelector('[data-lc-fallback]') || null;

  function setStatus(form, state, message) {
    const status = statusOf(form);
    if (!status) return;
    status.hidden = false;
    status.dataset.state = state;
    status.setAttribute('role', state === 'error' ? 'alert' : 'status');
    status.textContent = message;
  }

  function clearStatus(form) {
    const status = statusOf(form);
    if (!status) return;
    status.hidden = true;
    status.textContent = '';
    delete status.dataset.state;
  }

  function resetButton(form) {
    form.removeAttribute('aria-busy');
    const button = buttonOf(form);
    if (button) {
      button.disabled = false;
      button.textContent = 'Send me the challenge';
    }
  }

  function showSuccess(form, email) {
    form.dataset.done = 'true';
    resetButton(form);
    // No email is sent by the free pipeline; the success state must not claim one.
    setStatus(form, 'success', email
      ? `You're in — ${email} is saved.`
      : "You're in.");
    const status = statusOf(form);
    if (status) {
      const link = document.createElement('a');
      link.href = '/camps/';
      link.textContent = 'Pick a camp while dates are open';
      status.append(' ', link);
      status.focus({ preventScroll: false });
    }
  }

  function showError(form, message) {
    resetButton(form);
    setStatus(form, 'error', message);
    const input = inputOf(form);
    if (input) input.focus();
  }

  function showStaticFallback(form) {
    resetButton(form);
    setStatus(form, 'error', MESSAGES.static_unavailable);
    const fallback = fallbackOf(form);
    if (fallback) fallback.hidden = false;
    const status = statusOf(form);
    if (status) status.focus({ preventScroll: false });
  }

  function validEmail(value) {
    const email = String(value || '').trim();
    if (email.length < 6 || email.length > 254) return false;
    if (/[\r\n\0]/.test(email)) return false;
    const at = email.lastIndexOf('@');
    if (at < 1 || at > 64) return false;
    return EMAIL_RE.test(email);
  }

  async function submit(form) {
    const input = inputOf(form);
    const button = buttonOf(form);
    const email = input ? input.value.trim() : '';
    if (!validEmail(email)) {
      showError(form, MESSAGES.invalid_email);
      return;
    }
    clearStatus(form);
    form.setAttribute('aria-busy', 'true');
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending…';
    }
    const honeypot = form.querySelector('input[name="website"]');
    const payload = {
      email,
      website: honeypot ? honeypot.value : '',
      source: form.dataset.source || 'home',
    };
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });
      let data = null;
      try { data = await res.json(); } catch { /* non-JSON response */ }
      if (res.ok && data && data.ok) {
        showSuccess(form, email);
        return;
      }
      const code = data && typeof data.error === 'string' ? data.error : '';
      if (!code && (res.status === 404 || res.status === 405 || res.status === 501)) {
        showStaticFallback(form);
        return;
      }
      showError(form, MESSAGES[code] || MESSAGES.default);
    } catch {
      showError(form, MESSAGES.default);
    }
  }

  for (const form of forms) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submit(form);
    });
    const input = inputOf(form);
    if (input) {
      input.addEventListener('input', () => {
        const status = statusOf(form);
        if (status && status.dataset.state === 'error') clearStatus(form);
      });
    }
  }

  // No-JS fallback: /api/subscribe redirects back with ?subscribe=pending|error.
  const params = new URLSearchParams(location.search);
  const outcome = params.get('subscribe');
  if (outcome === 'pending' || outcome === 'error') {
    const hero = forms.find((form) => form.dataset.source === 'home-hero') || forms[0];
    if (outcome === 'pending') showSuccess(hero, '');
    else showError(hero, MESSAGES.default);
    params.delete('subscribe');
    const query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
  }
})();
