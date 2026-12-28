/* mock.js — tiny runtime for HTML mocks. No framework, no build step.
   - theme: ?theme=light|dark, localStorage, the mock bar / topbar toggle, or the `t` key
   - chrome: ?chrome=0 hides the mock bar and notes (used for screenshots)
   - nav: mobile drawer toggle and collapsible left-rail sections
   - data-state links: elements with [data-set-state] swap data-state on a target
   Everything degrades gracefully when JavaScript is off. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  var ICON_MOON = '<svg class="icon icon--sm" aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var ICON_SUN = '<svg class="icon icon--sm" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>';

  function readStored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) store('mock-theme', theme);
    var isDark = theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      if (button.hasAttribute('data-theme-icon-only')) {
        button.innerHTML = isDark ? ICON_SUN : ICON_MOON;
      } else if (button.hasAttribute('data-theme-labeled')) {
        button.innerHTML = (isDark ? ICON_SUN : ICON_MOON) + '<span>' + (isDark ? 'Switch to Light' : 'Switch to Dark') + '</span>';
      } else {
        button.textContent = isDark ? '☀ Light' : '☾ Dark';
      }
    });
  }

  var requested = params.get('theme');
  if (requested === 'light' || requested === 'dark') applyTheme(requested, false);
  else if (readStored('mock-theme')) applyTheme(readStored('mock-theme'), false);
  else applyTheme(currentTheme(), false);

  if (params.get('chrome') === '0') root.dataset.chrome = 'off';

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var chrome = event.target.closest('[data-chrome-toggle]');
    if (chrome) { root.dataset.chrome = root.dataset.chrome === 'off' ? 'on' : 'off'; return; }
    var menuBtn = event.target.closest('.hq-topbar__menu');
    if (menuBtn) {
      var rail = document.querySelector('.hq-rail');
      if (rail) {
        var open = rail.getAttribute('data-open') === 'true';
        rail.setAttribute('data-open', open ? 'false' : 'true');
        menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      }
      return;
    }
    var collapseBtn = event.target.closest('[data-collapse-target]');
    if (collapseBtn) {
      var targetEl = document.getElementById(collapseBtn.getAttribute('data-collapse-target'));
      if (targetEl) {
        var expanded = collapseBtn.getAttribute('aria-expanded') === 'true';
        targetEl.hidden = expanded;
        collapseBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        var label = collapseBtn.getAttribute('data-collapse-label');
        if (label) collapseBtn.setAttribute('aria-label', (expanded ? 'Expand ' : 'Collapse ') + label);
      }
      return;
    }
    var setter = event.target.closest('[data-set-state]');
    if (setter) {
      var target = document.querySelector(setter.getAttribute('data-target') || 'body');
      if (target) target.dataset.state = setter.getAttribute('data-set-state');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.target.matches('input, textarea, select, [contenteditable]')) return;
    if (event.key === 't' && !event.metaKey && !event.ctrlKey && !event.altKey) applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    if (event.key === 'Escape') {
      var open = document.querySelector('[data-dismiss-on-escape]');
      if (open) open.hidden = true;
      var rail = document.querySelector('.hq-rail[data-open="true"]');
      if (rail) rail.setAttribute('data-open', 'false');
    }
  });

  // Carry the current theme across sibling-state links so a review stays consistent.
  document.querySelectorAll('.mock-bar a[href]').forEach(function (link) {
    link.addEventListener('click', function () {
      try {
        var url = new URL(link.href);
        url.searchParams.set('theme', currentTheme());
        if (root.dataset.chrome === 'off') url.searchParams.set('chrome', '0');
        link.href = url.toString();
      } catch (e) { /* relative file URLs in some viewers */ }
    });
  });
})();
