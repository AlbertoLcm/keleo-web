(() => {
  const input = document.getElementById('help-query');
  const form = document.querySelector('.help-search');
  const groups = Array.from(document.querySelectorAll('.help-group'));
  const status = document.getElementById('search-status');
  const empty = document.getElementById('help-empty');
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function filter() {
    const query = normalize(input.value.trim());
    const words = query.split(/\s+/).filter(Boolean);
    let matches = 0;
    groups.forEach(group => {
      let visible = 0;
      group.querySelectorAll('details').forEach(answer => {
        const text = normalize(answer.textContent);
        const match = words.every(word => text.includes(word));
        answer.hidden = !match;
        if (match) visible++;
        if (!match) answer.open = false;
      });
      group.hidden = visible === 0;
      matches += visible;
    });
    empty.hidden = matches > 0;
    status.hidden = !query;
    status.textContent = query ? `${matches} ${matches === 1 ? 'respuesta encontrada' : 'respuestas encontradas'}.` : '';
  }
  input.addEventListener('input', filter);
  form.addEventListener('submit', event => {
    event.preventDefault(); filter();
    document.getElementById('help-results').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  document.getElementById('clear-search').addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  document.querySelectorAll('.help-topic').forEach(link => link.addEventListener('click', () => { input.value = ''; filter(); }));
})();
