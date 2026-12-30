/* NSF client-facing "Get a Quote" pages – shared mockup behaviour.
   Plain script (no modules) so the pages work when opened straight from a folder.
   Pages describe what they need in the HTML; nothing here is specific to one accordion:
     data-show-when="Yes"      follow-up, shown when the question just before it has this answer ("|" = or;
                              "2+" = at least two answers picked, or a counter at 2 or more)
     data-question="id"       with data-show-when: use the question with that id instead of the one just before
     data-list="list-id"       multi-select search box, options come from the <datalist> with that id
     data-choices-from="id"    with data-list: only offer the answers picked in the multi-select question with that id
     data-choices              the same answers as checkboxes, right after a data-choices-from search box (comparison)
     data-address              address search that fills in the address fields around it
     data-repeat="Site"        repeating group; [data-add] adds one, [data-remove] removes one
     data-counts               number stepper that sets how many items the repeating group after it has
     data-upload / data-download / data-tip / data-copy / data-toast   buttons */
(function () {
  'use strict';
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const svg = (path, size) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const TRASH = svg('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', 20);
  const CROSS = svg('M5 5l14 14M19 5L5 19', 14);
  const MAX_ITEMS = 25;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Fictional suggestions for the address search.
  const ADDRESSES = [
    { Street: '120 Harbour Road', City: 'Port Ellery', 'Province/State': 'Maine', 'Postal Code': '04999', Country: 'United States' },
    { Street: '8 Quayside Lane', City: 'Saltmarsh', 'Province/State': 'Cornwall', 'Postal Code': 'TR99 0XX', Country: 'United Kingdom' },
    { Street: '45 Calle del Puerto', City: 'Villamar', 'Province/State': 'Galicia', 'Postal Code': '15999', Country: 'Spain' }
  ];
  const addressText = a => Object.values(a).join(', ');
  const text = n => n.textContent.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  const labelOf = field => { const l = $(':scope > legend, :scope > label:not(.choice), :scope > .label', field); return l ? text(l) : ''; };

  /* ---- Messages ---- */
  let toastTimer;
  function toast(message) {
    const box = $('.toast');
    box.textContent = message;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { box.hidden = true; }, 4000);
  }

  /* ---- Answers and follow-up questions ---- */
  function selectValue(s) { return /^(please )?select/i.test(s.value) ? '' : s.value; }
  function answersOf(q) {
    if (q.matches('[data-list]')) return $$('.chip', q).map(c => c.dataset.value);
    const s = $('select', q);
    if (s) return [selectValue(s)];
    return $$('input:checked', q).map(i => i.value);
  }
  function syncFollowups(root) {
    $$('[data-show-when]', root).forEach(f => {
      let q = f.dataset.question ? document.getElementById(f.dataset.question) : f.previousElementSibling;
      while (q && q.matches('[data-show-when]')) q = q.previousElementSibling;
      const answers = q ? answersOf(q) : [];
      const atLeast = /^(\d+)\+$/.exec(f.dataset.showWhen);
      const wanted = f.dataset.showWhen.split('|');
      const counter = q && $('.stepper input', q);
      const count = counter ? +counter.value : answers.length;
      f.hidden = atLeast ? count < +atLeast[1] : !answers.some(a => wanted.includes(a));
    });
  }

  const allowedIn = field => field.dataset.choicesFrom ? answersOf(document.getElementById(field.dataset.choicesFrom)) : null;
  // An answer removed from the question above is removed here too.
  function syncChoices() {
    $$('[data-choices-from]').forEach(f => {
      const allowed = allowedIn(f);
      $$('.chip', f).forEach(c => { if (!allowed.includes(c.dataset.value)) c.remove(); });
    });
    $$('[data-choices]').forEach(g => {
      const f = g.previousElementSibling;
      const allowed = allowedIn(f);
      if ($$('input', g).map(b => b.value).join('|') !== allowed.join('|')) {
        g.replaceChildren(...allowed.map(value => {
          const box = el('input', { type: 'checkbox', value });
          box.setAttribute('aria-label', `${g.getAttribute('aria-label')} ${value}`);
          return el('label', { className: 'choice' }, box, el('span', { textContent: value }));
        }));
      }
      const picked = answersOf(f);
      $$('input', g).forEach(b => { b.checked = picked.includes(b.value); });
    });
  }

  function isAnswered(mark) {
    const q = mark.closest('.field, fieldset');
    if (!q) return true; // a heading for a set of questions
    const products = $('.products', q);
    if (products) return $$('.repeat-item input[type="text"]:not([role="combobox"])', products).some(i => i.value.trim());
    if (q.matches('[data-list]')) return !!$('.chip', q);
    if ($('.upload', q)) return !!$('.upload .file-row', q);
    if ($('.files', q)) return !!$('.files li', q);
    if ($('input[type="radio"], input[type="checkbox"]', q)) return !!$('input:checked', q);
    const s = $('select', q);
    if (s) return !!selectValue(s);
    const c = $('input:not(.date-native), textarea', q);
    return !c || !!c.value.trim();
  }
  function isShown(node, body) { const h = node.closest('[hidden]'); return !h || h === body || h.contains(body); }
  function isComplete(accordion) {
    const body = $('.accordion-body', accordion);
    return $$('.req', body).every(m => !isShown(m, body) || isAnswered(m));
  }

  /* ---- Keep everything derived from the answers up to date ---- */
  function sync() {
    syncFollowups();
    syncChoices();
    $$('.accordion').forEach(a => {
      const done = isComplete(a);
      const badge = $('.badge', a);
      badge.classList.toggle('complete', done);
      badge.textContent = done ? 'Completed' : 'Information Needed';
      const names = $$('.products .repeat-item', a).map(row => {
        const inputs = $$('input[type="text"]', row);
        const i = inputs.find(x => /target species/i.test(x.getAttribute('aria-label'))) || inputs[0];
        return i.value.trim();
      }).filter(Boolean);
      const activities = [...new Set($$('[data-list*="activity"] .chip', a).map(c => c.dataset.value))];
      // Addresses contain commas, so several sites are separated by semicolons.
      // Standards that do not ask for a site address show the number of sites instead.
      const addressFields = $$('[data-address]', a).filter(f => labelOf(f) === 'Site Address:');
      const sites = addressFields.length
        ? addressFields.map(f => $('input', f).value.trim()).filter(Boolean).join('; ')
        : $$('.sub-head h4', a).filter(h => /^Site \d+$/.test(text(h))).length;
      $$('[data-scope="sites"]', a).forEach(d => { d.textContent = sites; });
      $$('[data-scope="products"]', a).forEach(d => { d.textContent = [...new Set(names)].join(', '); });
      $$('[data-scope="activities"]', a).forEach(d => { d.textContent = activities.join(', '); });
    });
    const waiting = $$('.accordion .badge').some(b => !b.classList.contains('complete'));
    $$('.tab .dot, .tab .visually-hidden').forEach(n => { n.hidden = !waiting; });
    $$('.copy-panel').forEach(p => { if (!p.hidden) fillCopyPanel(p); });
  }

  /* ---- Repeating groups ---- */
  const templates = new WeakMap();
  let copyNumber = 0;
  const itemsOf = r => $$(':scope > .repeat-item', r);
  function setUpRepeats(root) {
    // Outer groups first, so their saved copy still holds untouched inner groups.
    $$('.repeat', root).forEach(r => {
      templates.set(r, itemsOf(r)[0].cloneNode(true));
      renumber(r);
    });
  }
  function counterOf(r) {
    const f = r.previousElementSibling;
    return f && $('[data-counts] input', f);
  }
  function renumber(r) {
    const name = r.dataset.repeat;
    const items = itemsOf(r);
    items.forEach((item, i) => {
      const n = i + 1;
      const swap = s => s.replace(new RegExp(name + ' \\d+'), `${name} ${n}`);
      const title = $(':scope > .sub-head h4', item) || (item.matches('.shift') && $('label', item));
      if (title) title.lastChild.nodeValue = swap(title.lastChild.nodeValue);
      if (item.matches('.product-row')) $$('[aria-label]', item).forEach(x => x.setAttribute('aria-label', swap(x.getAttribute('aria-label'))));
      let remove = $$('[data-remove]', item).find(b => b.closest('.repeat-item') === item);
      if (!remove && items.length > 1) {
        remove = el('button', { type: 'button', className: 'icon-btn added', innerHTML: TRASH });
        remove.dataset.remove = '';
        ($(':scope > .sub-head', item) || item).append(remove);
      }
      if (remove) {
        remove.setAttribute('aria-label', `Remove ${name} ${n}`);
        remove.hidden = items.length === 1;
      }
    });
    const counter = counterOf(r);
    if (counter) counter.value = items.length;
  }
  function addItem(r) {
    if (itemsOf(r).length >= MAX_ITEMS) { toast(`This mockup stops at ${MAX_ITEMS} items.`); return null; }
    const item = templates.get(r).cloneNode(true);
    const suffix = '-copy' + (++copyNumber);
    const ids = $$('[id]', item).map(x => x.id);
    $$('*', item).forEach(x => {
      ['for', 'aria-describedby', 'aria-controls', 'data-tip'].forEach(a => { if (ids.includes(x.getAttribute(a))) x.setAttribute(a, x.getAttribute(a) + suffix); });
      if (x.id) x.id += suffix;
      if (x.name) x.name += suffix;
    });
    const items = itemsOf(r);
    items[items.length - 1].after(item);
    setUpRepeats(item);
    renumber(r);
    return item;
  }
  function setCount(r, n) {
    n = Math.min(Math.max(n, 1), MAX_ITEMS);
    while (itemsOf(r).length < n) addItem(r);
    itemsOf(r).slice(n).forEach(i => i.remove());
    renumber(r);
  }
  function countedGroup(stepper) {
    return stepper.matches('[data-counts]') ? stepper.closest('.field').nextElementSibling : null;
  }
  // A counter starts empty and stays unanswered until the client uses it.
  function setStepper(stepper, n) {
    const min = +stepper.dataset.min;
    const group = countedGroup(stepper);
    if (!Number.isFinite(n) && !group) { $('input', stepper).value = ''; return; }
    n = Math.max(min, Number.isFinite(n) ? n : min);
    $('input', stepper).value = n;
    if (group) setCount(group, n);
  }

  /* ---- Search boxes: multi-select lists and addresses ---- */
  let open = null; // { input, list, active }
  function closeList() {
    if (!open) return;
    open.list.remove();
    open.input.setAttribute('aria-expanded', 'false');
    open.input.removeAttribute('aria-activedescendant');
    open.input.removeAttribute('aria-controls');
    open = null;
  }
  function openList(input) {
    closeList();
    const field = input.closest('[data-list], [data-address]');
    const query = input.value.trim().toLowerCase();
    let options;
    if (field.matches('[data-address]')) {
      options = ADDRESSES.map(a => ({ value: addressText(a) }));
      // A chosen street stays in the box; offer everything again rather than "No matches".
      if (!options.some(o => o.value.toLowerCase().includes(query))) options = [];
    } else {
      const chosen = answersOf(field);
      options = $$('option', document.getElementById(field.dataset.list)).map(o => ({ value: o.value, group: o.dataset.group })).filter(o => !chosen.includes(o.value));
      const allowed = allowedIn(field);
      if (allowed) options = options.filter(o => allowed.includes(o.value));
    }
    options = options.filter(o => o.value.toLowerCase().includes(query));
    if (field.matches('[data-address]') && !options.length) return;
    const list = el('ul', { className: 'options', id: input.id + '-options' });
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', labelOf(field) || input.getAttribute('aria-label'));
    let group;
    options.forEach((o, i) => {
      if (o.group && o.group !== group) {
        group = o.group;
        const h = el('li', { className: 'options-group', textContent: group });
        h.setAttribute('role', 'presentation');
        list.append(h);
      }
      const li = el('li', { className: 'option', id: `${input.id}-option-${i}`, textContent: o.value });
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      list.append(li);
    });
    if (!options.length) list.append(el('li', { className: 'options-group', textContent: 'No matches' }));
    input.parentElement.append(list);
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-controls', list.id);
    open = { input, list, active: -1 };
  }
  function moveActive(step) {
    const all = $$('.option', open.list);
    if (!all.length) return;
    if (all[open.active]) all[open.active].setAttribute('aria-selected', 'false');
    open.active = open.active < 0 && step < 0 ? all.length - 1 : (open.active + step + all.length) % all.length;
    const now = all[open.active];
    now.setAttribute('aria-selected', 'true');
    now.scrollIntoView({ block: 'nearest' });
    open.input.setAttribute('aria-activedescendant', now.id);
  }
  function addChip(field, value) {
    if (answersOf(field).includes(value)) return;
    const b = el('button', { type: 'button', className: 'chip-remove', innerHTML: CROSS });
    b.setAttribute('aria-label', `Remove ${value}`);
    const chip = el('li', { className: 'chip' }, b, el('span', { textContent: value }));
    chip.dataset.value = value;
    $('.chips', field).append(chip);
  }
  function choose(option) {
    const input = open.input;
    const value = option.textContent;
    const field = input.closest('[data-list], [data-address]');
    closeList();
    if (field.matches('[data-list]')) {
      addChip(field, value);
      input.value = '';
    } else {
      const address = ADDRESSES.find(a => addressText(a) === value);
      const box = field.closest('.sub-box, .block-box');
      input.value = value;
      $$('.field', box).filter(f => f.closest('.sub-box, .block-box') === box).forEach(f => {
        const key = labelOf(f).replace(/:$/, '');
        if (key in address) $('input', f).value = address[key];
      });
    }
    input.focus();
    sync();
  }

  /* ---- Uploads: the real file window opens, but only the file name is used ---- */
  function upload(button) {
    const picker = el('input', { type: 'file' });
    if (/PDF/.test(button.textContent)) picker.accept = '.pdf';
    picker.addEventListener('change', () => { if (picker.files[0]) addFile(button, picker.files[0].name); });
    picker.click();
  }
  function removeFileButton(name) {
    const b = el('button', { type: 'button', className: 'icon-btn', innerHTML: TRASH });
    b.dataset.removeFile = '';
    b.setAttribute('aria-label', `Remove ${name}`);
    return b;
  }
  function addFile(button, name) {
    if (button.dataset.upload === 'file') {
      button.closest('.field').querySelector('.files').append(el('li', {}, el('span', { textContent: name }), removeFileButton(name)));
    } else {
      const table = button.closest('table');
      const headings = $$('th', table).map(text);
      const row = el('tr', { className: 'file-row' });
      headings.forEach((h, i) => {
        const td = el('td');
        if (i === 0) td.append(el('span', { className: 'file-name' }, el('span', { textContent: name }), removeFileButton(name)));
        else if (/Type/.test(h)) td.textContent = name.includes('.') ? name.split('.').pop().toUpperCase() : 'File';
        else { const d = el('input', { type: 'text', className: 'control' }); d.setAttribute('aria-label', `${h} for ${name}`); td.append(d); }
        row.append(td);
      });
      button.closest('tr').before(row);
    }
    sync();
  }

  /* ---- Copy Data from Another Service ---- */
  const titleOf = a => text($('.accordion-head > span', a));
  function fillCopyPanel(panel) {
    const me = panel.closest('.accordion');
    const ready = $$('.accordion').filter(a => a !== me && isComplete(a));
    const select = $('select', panel);
    const wanted = ready.map(titleOf);
    $('.copy-empty', panel).hidden = ready.length > 0;
    select.hidden = !ready.length;
    if ([...select.options].slice(1).map(o => o.text).join('|') !== wanted.join('|')) {
      select.length = 1;
      wanted.forEach(t => select.add(new Option(t)));
    }
  }
  // Two questions match when the building block, the item (Site 1, Site 2…) and the wording are the same.
  function placeOf(node, a) {
    const parts = [];
    for (let n = node.parentElement; n && n !== a; n = n.parentElement) {
      if (n.matches('.repeat-item')) parts.unshift(n.parentElement.dataset.repeat + itemsOf(n.parentElement).indexOf(n));
      if (n.matches('.block')) parts.unshift(text($('h3', n)));
    }
    return parts.join(' > ');
  }
  function questionsOf(a) {
    const map = new Map();
    $$('.field', $('.accordion-body', a)).forEach(f => {
      const label = labelOf(f);
      if (!label || $('.products, .upload, .files, .stepper[data-counts]', f)) return;
      const place = placeOf(f, a) + ' > ';
      let key = place + label;
      for (let n = 2; map.has(key); n++) key = place + label + ' #' + n;
      map.set(key, f);
    });
    $$('.products .repeat-item input', a).forEach(i => map.set(placeOf(i, a) + ' > ' + i.getAttribute('aria-label'), i));
    return map;
  }
  function copyInto(from, to) {
    const src = $('.accordion-body', from);
    const groups = a => new Map($$('.repeat', a).map(r => [placeOf(r, a) + ' > ' + r.dataset.repeat, r]));
    $$('.repeat', src).forEach(r => {
      if (!isShown(r, src)) return;
      const target = groups(to).get(placeOf(r, from) + ' > ' + r.dataset.repeat);
      if (target && itemsOf(target).length < itemsOf(r).length) setCount(target, itemsOf(r).length);
    });
    const targets = questionsOf(to);
    let copied = 0;
    questionsOf(from).forEach((f, key) => {
      const t = targets.get(key);
      if (!t || !isShown(f, src)) return;
      if (f.matches('input')) {
        if (f.type === 'checkbox') { if (f.checked && !t.checked) { t.checked = true; copied++; } }
        else if (f.value && !t.value) { t.value = f.value; copied++; }
        return;
      }
      if (f.matches('[data-list]')) {
        if (!t.matches('[data-list]') || answersOf(t).length) return;
        const allowed = $$('option', document.getElementById(t.dataset.list)).map(o => o.value);
        const values = answersOf(f).filter(v => allowed.includes(v));
        values.forEach(v => addChip(t, v));
        if (values.length) copied++;
        return;
      }
      const picked = $$('input:checked', f);
      if (picked.length) {
        if ($('input:checked', t)) return;
        const hits = $$('input[type="radio"], input[type="checkbox"]', t).filter(i => picked.some(p => p.value === i.value));
        hits.forEach(i => { i.checked = true; });
        if (hits.length) copied++;
        return;
      }
      const a = $('select, textarea, input.control, .stepper input', f);
      const b = $('select, textarea, input.control, .stepper input', t);
      if (!a || !b || a.tagName !== b.tagName) return;
      if (a.matches('select')) {
        if (!selectValue(a) || b.selectedIndex > 0 || a.value === b.value || ![...b.options].some(o => o.value === a.value)) return;
        b.value = a.value; copied++;
      } else if (a.value && !b.value) { b.value = a.value; copied++; }
    });
    return copied;
  }

  /* ---- Small pop-up explanations ---- */
  // Beside the info icon when there is room, otherwise under it at the right, so the answers stay visible.
  function placeTip(button) {
    const tip = document.getElementById(button.dataset.tip);
    const field = tip.parentElement;
    if (!field.matches('.field')) return;
    const beside = button.offsetLeft + button.offsetWidth + 12;
    const box = tip.closest('.block-box');
    const edge = box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight);
    const room = edge - field.getBoundingClientRect().left - beside; // may reach over the next column
    const fits = room >= 300;
    const width = Math.min(420, fits ? room : field.clientWidth);
    tip.style.width = width + 'px';
    tip.style.left = (fits ? beside : field.clientWidth - width) + 'px';
    tip.style.top = (fits ? button.offsetTop - 12 : button.offsetTop + button.offsetHeight + 8) + 'px';
  }
  function closeTips(except) {
    $$('[data-tip]').forEach(b => {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      document.getElementById(b.dataset.tip).hidden = true;
    });
  }

  // They open on hover or keyboard focus. Touch screens have no hover, so a tap opens them there.
  let tipTimer, pointer = 'mouse';
  function openTip(button) {
    clearTimeout(tipTimer);
    closeTips(button);
    button.setAttribute('aria-expanded', 'true');
    document.getElementById(button.dataset.tip).hidden = false;
    placeTip(button);
  }
  // The short delay lets the pointer move from the icon onto the explanation.
  function closeTipsSoon() { clearTimeout(tipTimer); tipTimer = setTimeout(closeTips, 200); }
  document.addEventListener('pointerdown', e => { pointer = e.pointerType; }, true);
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const b = e.target.closest('[data-tip]');
    if (b) openTip(b);
    else if (e.target.closest('.tip')) clearTimeout(tipTimer);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType !== 'touch' && e.target.closest('[data-tip], .tip')) closeTipsSoon();
  });
  document.addEventListener('focusin', e => {
    if (e.target.matches('[data-tip]:focus-visible')) openTip(e.target);
  });
  document.addEventListener('focusout', e => { if (e.target.matches('[data-tip]')) closeTipsSoon(); });

  /* ---- Events ---- */
  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const hit = sel => t.closest(sel);
    let b;
    if (!hit('.tip')) closeTips(hit('[data-tip]'));
    if ((b = hit('.option'))) { choose(b); return; }
    if (open && !open.input.parentElement.contains(t)) closeList();
    if ((b = hit('[role="combobox"]'))) { if (!open) openList(b); return; }
    if ((b = hit('.accordion-head'))) {
      const show = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', show);
      document.getElementById(b.getAttribute('aria-controls')).hidden = !show;
    } else if ((b = hit('[data-tip]'))) {
      if (pointer === 'touch') {
        if (b.getAttribute('aria-expanded') === 'true') closeTips();
        else openTip(b);
      }
    } else if ((b = hit('[data-step]'))) {
      const s = b.closest('.stepper');
      setStepper(s, (parseInt($('input', s).value, 10) || 0) + +b.dataset.step);
      sync();
    } else if ((b = hit('[data-add]'))) {
      const item = addItem(b.closest('.repeat'));
      sync();
      if (item) $('input, select, textarea', item).focus();
    } else if ((b = hit('[data-remove]'))) {
      const item = b.closest('.repeat-item');
      const r = item.parentElement;
      const next = $('[data-add]', r) && $$('[data-add]', r).find(x => x.parentElement === r);
      item.remove();
      renumber(r);
      sync();
      (next || counterOf(r)).focus();
    } else if ((b = hit('.chip-remove'))) {
      const field = b.closest('[data-list]');
      b.closest('.chip').remove();
      sync();
      $('[role="combobox"]', field).focus();
    } else if ((b = hit('[data-upload]'))) {
      upload(b);
    } else if ((b = hit('[data-remove-file]'))) {
      const field = b.closest('.field');
      b.closest('li, tr').remove();
      sync();
      $('[data-upload]', field).focus();
    } else if ((b = hit('[data-download]'))) {
      toast(`${b.dataset.download} would download here.`);
    } else if ((b = hit('.date-btn'))) {
      const native = b.parentElement.querySelector('.date-native');
      if (native.showPicker) native.showPicker(); else native.focus();
    } else if ((b = hit('[data-copy]'))) {
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      panel.hidden = !panel.hidden;
      b.setAttribute('aria-expanded', !panel.hidden);
      if (!panel.hidden) { $('.copy-status', panel).textContent = ''; fillCopyPanel(panel); }
    } else if ((b = hit('[data-toast]'))) {
      e.preventDefault();
      toast(`${b.dataset.toast} – not designed in this prototype.`);
    } else if (hit('a[href="#"]')) {
      e.preventDefault();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.matches('[role="combobox"]')) openList(e.target);
    const choices = e.target.closest('[data-choices]');
    if (choices) {
      const field = choices.previousElementSibling;
      if (e.target.checked) addChip(field, e.target.value);
      else $$('.chip', field).filter(c => c.dataset.value === e.target.value).forEach(c => c.remove());
    }
    if (!e.target.closest('.copy-panel')) sync();
  });

  // Text typed into a multi-select box is only a search, so do not leave it looking like an answer.
  document.addEventListener('focusout', e => {
    if (e.target.matches('[data-list] [role="combobox"]')) e.target.value = '';
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('.date-native')) {
      const [y, m, d] = t.value.split('-');
      if (d) $('.control', t.parentElement).value = `${d}-${MONTHS[m - 1]}-${y}`;
    } else if (t.matches('input[type="number"]')) {
      if (+t.value < 0) t.value = 0;
    } else if (t.closest('.stepper')) {
      setStepper(t.closest('.stepper'), parseInt(t.value, 10));
    } else if (t.closest('.copy-panel')) {
      const panel = t.closest('.copy-panel');
      const from = $$('.accordion').find(a => titleOf(a) === t.value);
      if (!from) return;
      const n = copyInto(from, panel.closest('.accordion'));
      $('.copy-status', panel).textContent = n
        ? `${n} matching ${n === 1 ? 'answer' : 'answers'} copied. Please review them below.`
        : 'No new matching answers to copy.';
    }
    sync();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (open) closeList();
      closeTips();
      return;
    }
    if (!e.target.matches('[role="combobox"]')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) openList(e.target);
      if (open) moveActive(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const active = $$('.option', open.list)[open.active];
      if (active) choose(active);
    } else if (e.key === 'Tab') {
      closeList();
    }
  });

  $$('[data-tip]').forEach(b => b.setAttribute('aria-describedby', b.dataset.tip));
  setUpRepeats();
  sync();
  // Browsers can put earlier answers back after a reload.
  window.addEventListener('pageshow', sync);
})();
