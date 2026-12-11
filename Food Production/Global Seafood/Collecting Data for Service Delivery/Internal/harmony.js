// Harmony System – shared mockup behaviour.
// Pages describe their header with data-* attributes on <body>:
//   data-nav             active top-nav item ("Home", "Projects", ...)
//   data-standard        Service Offering(s) shown in the project record header (omit for no record header)
//   data-entity-label    label for the account field (default "Account Name")
//   data-home            href for the Home nav item / back links (default "index.html")
//   data-chrome="none"   skip the injected header entirely (e.g. full-screen document viewers)
(function () {
  const body = document.body;
  // Folder this script is served from, so shared assets (nsf-logo.png) load from pages in any folder
  const ASSETS = document.currentScript.src.replace(/[^/]*$/, '');
  const PROJECT = {
    id: 'FN-2026-1',
    name: 'Nacionālā zvejniecības ražotāju organizācija (NZRO)',
    account: 'Nacionālās zvejniecības ražotāju organizācija (NZRO)'
  };

  function header() {
    if (body.dataset.chrome === 'none') return;
    const active = body.dataset.nav || 'Projects';
    const home = body.dataset.home || 'index.html';
    const items = ['Home', 'Opportunities', 'Quotes', 'Dashboards', 'Products', 'Projects'];
    // Simple drawn icons (24×24, currentColor) for the Salesforce-style header
    const svg = (body, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
    const ICON = {
      search: svg('<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'),
      star: svg('<path fill="currentColor" d="M12 2.5l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.3l-6.1 3.4 1.5-6.7-5.1-4.6 6.8-.7z"/>'),
      caretDown: svg('<path fill="currentColor" d="M6 9h12l-6 7z"/>'),
      plus: svg('<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'),
      help: svg('<path d="M8.5 8.5a3.5 3.5 0 1 1 5.2 3.1c-1.1.6-1.7 1.3-1.7 2.6v.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19.5" r="1.7" fill="currentColor"/>'),
      gear: svg('<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="3.6" stroke-dasharray="3.2 3.24"/><circle cx="12" cy="12" r="6.6" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="#fff"/>'),
      bell: svg('<path fill="currentColor" d="M12 2.5a6 6 0 0 0-6 6v4.2L4 16v1.2h16V16l-2-3.3V8.5a6 6 0 0 0-6-6z"/><circle cx="12" cy="19.6" r="2.2" fill="currentColor"/>'),
      person: svg('<circle cx="12" cy="9" r="4" fill="#fff"/><path fill="#fff" d="M4.5 20.5a7.5 7.5 0 0 1 15 0z"/>'),
      chevron: svg('<path d="M5 8.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 'chevron')
    };
    const nav = items.map(n =>
      `<a class="nav-item${n === active ? ' active' : ''}" href="${n === 'Home' ? home : '#'}">${n}${n === 'Home' ? '' : ICON.chevron}</a>`
    ).join('');

    let html = `
      <header class="global-header">
        <img class="logo" src="${ASSETS}nsf-logo.png" alt="NSF">
        <label class="search">${ICON.search}<input type="search" placeholder="Search..." aria-label="Search"></label>
        <div class="utility" aria-label="Utility bar">
          <span class="fav-group" title="Favorites"><span class="icon">${ICON.star}</span><span class="fav-caret">${ICON.caretDown}</span></span>
          <span class="icon" title="New">${ICON.plus}</span>
          <span class="icon" title="Help">${ICON.help}</span>
          <span class="icon" title="Setup">${ICON.gear}</span>
          <span class="icon" title="Notifications">${ICON.bell}</span>
          <span class="avatar" aria-label="Profile">${ICON.person}</span>
        </div>
      </header>
      <nav class="app-nav" aria-label="App navigation">
        <span class="app-launcher"><span class="waffle" aria-hidden="true">${'<i></i>'.repeat(9)}</span>Harmony System</span>
        ${nav}
        <span class="edit" title="Edit nav items">&#9998;</span>
      </nav>`;

    if (body.dataset.standard) {
      html += `
      <section class="record-header">
        <div class="record-title-row">
          <div class="record-icon" aria-hidden="true">&#9776;</div>
          <div>
            <div class="record-eyebrow">Project</div>
            <h1 class="record-title">${PROJECT.id} ${PROJECT.name}</h1>
          </div>
          <div class="record-actions btn-group">
            <button type="button" data-toast="Message composer would open here">Message</button>
            <button type="button" data-toast="Project data view would open here">View Data</button>
            <button type="button" aria-label="More actions">&#9662;</button>
          </div>
        </div>
        <div class="record-fields">
          <div><div class="label">Project ID:</div><a class="dotted" href="#">${PROJECT.id}</a></div>
          <div><div class="label">${body.dataset.entityLabel || 'Account Name'}</div><a class="dotted" href="#">${PROJECT.account}</a></div>
          <div><div class="label">NSF Project Team:</div><a class="dotted" href="#">View Team</a></div>
          <div><div class="label">Service Offering(s):</div><ul><li>${body.dataset.standard}</li></ul></div>
        </div>
      </section>`;
    }
    const top = document.createElement('div');
    top.className = 'top';
    top.innerHTML = html;
    body.prepend(top);
  }

  function tabs() {
    document.querySelectorAll('[data-tabs]').forEach(list => {
      const all = [...list.querySelectorAll('[role=tab]')];
      all.forEach(tab => tab.addEventListener('click', () => {
        all.forEach(t => {
          const on = t === tab;
          t.setAttribute('aria-selected', on);
          const panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
      }));
    });
  }

  function sections() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('[aria-controls][aria-expanded]');
      if (!btn) return;
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
    });
  }

  function toasts() {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    body.append(toast);
    let timer;
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-toast]');
      if (!el) return;
      e.preventDefault();
      toast.textContent = el.dataset.toast;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 2200);
    });
  }

  header();
  tabs();
  sections();
  toasts();
})();
