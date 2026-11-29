const tabs = document.querySelector('[data-term-tabs]');
if (tabs) {
  tabs.hidden = false;
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.term').forEach((t) => { t.hidden = b.dataset.g !== 'All' && t.dataset.group !== b.dataset.g; });
  });
}
