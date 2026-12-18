(() => {
  const key = 'studentExchange.theme.v1';
  const saved = (() => { try { return localStorage.getItem(key); } catch { return null; } })();
  const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const initial = saved === 'light' || saved === 'dark' ? saved : (systemDark ? 'dark' : 'light');
  document.documentElement.dataset.theme = initial;

  const apply = (theme, persist = true) => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121a1e' : '#f4f6f4');
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', `Switch to ${next} theme`);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      const label = button.querySelector('.theme-label');
      if (label) label.textContent = `${next === 'dark' ? 'Dark' : 'Light'} mode`;
      const icon = button.querySelector('.theme-icon');
      if (icon) icon.innerHTML = theme === 'dark'
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/></svg>';
    });
    if (persist) { try { localStorage.setItem(key, theme); } catch { /* Theme still works for this visit. */ } }
  };

  document.addEventListener('DOMContentLoaded', () => {
    apply(document.documentElement.dataset.theme, false);
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.addEventListener('click', () => {
      apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    }));
    if (!saved && window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (event) => {
        let hasChoice = false;
        try { hasChoice = Boolean(localStorage.getItem(key)); } catch { /* Continue following the system theme. */ }
        if (!hasChoice) apply(event.matches ? 'dark' : 'light', false);
      });
    }
  });
})();
