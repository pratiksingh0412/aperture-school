// Sends the 404 page search form to the instant search palette (or /find without it).
(() => {
  const form = document.querySelector('.nf-search');
  const input = document.getElementById('nf-q');
  if (!form || !input) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (window.aperturePlus && typeof window.aperturePlus.open === 'function') {
      window.aperturePlus.open(q);
    } else {
      location.href = '/find' + (q ? '?q=' + encodeURIComponent(q) : '');
    }
  });
})();
