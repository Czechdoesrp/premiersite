(async function () {
  const $ = s => document.querySelector(s), copy = o => JSON.parse(JSON.stringify(o));
  const T = (k, l) => ({ k, l }), A = (k, l) => ({ k, l, t: 'area' }), I = (k, l) => ({ k, l, t: 'img' }), O = (k, l, o) => ({ k, l, t: 'pick', o }), L = (k, l, one, f) => ({ k, l, t: 'list', one, f });
  const V = (k, l) => ({ k, l, t: 'video' });
  const link = T('link', 'Link'), text = T('text', 'Text');
  const product = [I('img', 'Photo'), T('name', 'Product name'), T('brand', 'Brand'), T('price', 'Weekly price ($)'), T('payments', 'Number of payments'), T('cash', 'Cash price ($)'), T('stock', 'Stock number'), O('cond', 'Condition', ['New', 'Used', '']), O('badge', 'Extra label', ['', 'Most rented', 'Clearance', 'Special']), link];
  // What each panel can edit. k = name in the saved content, l = label shown here.
  const PANELS = {
    menu: ['Top bar and menu', [I('logo', 'Logo'), T('storeName', 'Store name in top bar'), T('search', 'Search box hint'), L('top', 'Top bar links', 'link', [text, link]), L('items', 'Menu items', 'menu item', [text, link, T('count', 'Number bubble (optional)'), O('gold', 'Gold text', ['', 'yes'])])]],
    store: ['Store info', [T('title', 'Heading'), T('city', 'City (blue text)'), A('intro', 'Description'), T('address', 'Address'), T('phone', 'Phone'), T('hours', 'Hours label'), T('brand', 'Small text above heading'), T('rating', 'Google rating'), T('ratingText', 'Review count'), T('apply', 'Application button text'), T('applyLink', 'Application button link')], 'The phone, address and hours also appear in the Questions and About panels. Change them there too.'],
    banners: ['Banners and promos', [L('items', 'Banners', 'banner', [I('img', 'Banner picture (3 times as wide as tall)'), T('alt', 'Description of the picture'), link]), L('promos', 'Promo cards', 'promo card', [T('eye', 'Small heading'), T('title', 'Title'), A('text', 'Text'), T('cta', 'Link text'), link])]],
    promo: ['Promo products', [T('title', 'Heading'), L('items', 'Promo products', 'promo product', [O('show', 'Show on homepage', ['yes', 'no']), I('img', 'Photo'), T('name', 'Product name'), A('text', 'Short description'), T('price', 'Weekly price ($)'), T('terms', 'Term and cash price, such as 78 weeks · cash $779.99'), T('cta', 'Button text'), link])], 'Set "Show on homepage" to no to hide a product without deleting it. Show the term and cash price whenever you show a weekly price.'],
    whatsnew: ["What's new videos", [T('script', 'Heading, first line'), T('title', 'Heading, second line'), L('items', 'Videos', 'video', [V('video', 'Upload a video'), T('title', 'Caption')])], 'The videos here now are examples. Open one to replace it. MP4 files work best, up to 200 MB.'],
    perks: ['Want perks', [T('title', 'Heading'), T('script', 'Script line'), V('video', 'Upload a video'), T('cta', 'Button text'), link], 'The video here now is an example. MP4 files work best, up to 200 MB.'],
    categories: ['Shop by category', [T('title', 'Heading'), T('more', 'Link text'), link, L('items', 'Categories', 'category', [I('img', 'Picture'), T('name', 'Name'), T('count', 'Item count'), link])]],
    available: ['Available today', [T('title', 'Heading'), T('more', 'Link text'), link, L('items', 'Products', 'product', product)]],
    deals: ['Under $25 and preleased', [T('title1', 'Left heading'), T('more1', 'Left link text'), T('link1', 'Left link'), L('items1', 'Left products', 'product', product), T('title2', 'Right heading'), T('more2', 'Right link text'), T('link2', 'Right link'), L('items2', 'Right products', 'product', product)]],
    how: ['How it works', [T('title', 'Heading'), T('cta', 'Button text'), link, L('items', 'Steps', 'step', [T('title', 'Title'), A('text', 'Text')])]],
    reviews: ['Customer reviews', [T('title', 'Heading'), T('rating', 'Rating'), T('from', 'Review count text'), T('asof', 'Date text'), link, L('items', 'Reviews', 'review', [T('name', 'Name'), T('date', 'Date'), A('text', 'Review')]), T('note', 'Small text below')], 'Only use real reviews customers left on Google, word for word.'],
    faq: ['Questions', [T('title', 'Heading'), L('items', 'Questions', 'question', [T('q', 'Question'), A('a', 'Answer')])]],
    delivery: ['Delivery ZIP check', [T('title', 'Heading'), A('text', 'Text'), T('label', 'Box label'), T('button', 'Button text')]],
    brands: ['Brands', [T('title', 'Heading'), L('items', 'Brands', 'brand', [T('name', 'Name'), T('count', 'Item count'), link])]],
    about: ['About the store', [T('title', 'Heading'), A('p1', 'First paragraph'), A('p2', 'Second paragraph'), I('img', 'Store photo')]],
    legal: ['Legal note', [A('text', 'Text')], 'Check with your legal or corporate contact before changing this wording.'],
    footer: ['Footer', [L('cols', 'Columns', 'column', [T('title', 'Title'), L('links', 'Links', 'link', [text, link])]), T('copy', 'Copyright line')]]
  };
  const status = m => { $('#status').textContent = m; };
  let spanish, c, original, start, rev = null, dirty = false, cur = 'layout', ready = false;

  try {
    original = await (await fetch('/content/original.json')).json();
    const extra = await (await fetch('/content/additions.json')).json();
    spanish = await (await fetch('/content/spanish.json')).json();
    start = upgrade(copy(original), extra);
    const r = await fetch('/api/content');
    if (r.status === 204) c = copy(start);
    else if (r.ok) { c = upgrade(await r.json(), extra); rev = r.headers.get('x-rev'); }
    else throw 0;
  } catch { status('Your content could not be loaded. Refresh to try again.'); $('#save').disabled = $('#export').disabled = $('#changes').disabled = true; return; }

  const send = m => $('#preview').contentWindow.postMessage(m, location.origin);
  const refresh = () => ready && send({ content: c, lang: cur === 'spanish' ? 'es' : 'en', dict: { ...spanish, ...c.es } });
  const touch = () => { dirty = true; status('You have unsaved changes'); refresh(); };
  addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; if (e.data.ready) { ready = true; refresh(); } if (PANELS[e.data.open]) { document.body.classList.remove('show'); open(e.data.open); } });
  $('#preview').src = '/'; // loaded only now, so its "ready" message is not missed
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const btn = (t, f, cls = '') => el('button', { type: 'button', textContent: t, onclick: f, className: cls });
  const move = (l, i, d, again) => { const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; touch(); again(); };

  async function shrink(file) { // keeps uploads small enough for Netlify
    const b = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(b.width, b.height)), cv = el('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height);
    const type = file.type === 'image/png' || file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    return new Promise(r => cv.toBlob(r, type, 0.88));
  }
  const PART = 3 * 1024 * 1024; // videos go up in pieces because Netlify limits the size of each upload
  async function sendVideo(file) {
    const type = file.type || 'video/mp4';
    const r = await fetch('/api/video', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type, size: file.size, part: PART }) });
    if (!r.ok) throw 0; const { id } = await r.json(), n = Math.ceil(file.size / PART);
    for (let i = 0; i < n; i++) {
      status(`Uploading video: ${Math.round(i / n * 100)}%`);
      for (let tries = 0; ; tries++) { const p = await fetch(`/api/video/${id}/${i}`, { method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: file.slice(i * PART, (i + 1) * PART) }).catch(() => ({})); if (p.ok) break; if (tries > 1) throw 0; }
    }
    return '/api/video/' + id;
  }
  function field(o, f) {
    if (f.t === 'video') {
      const v = el('video', { src: o[f.k] || '', controls: true, preload: 'metadata' }), url = el('input', { value: o[f.k] || '', oninput: () => { o[f.k] = url.value.trim(); touch(); }, onchange: () => { v.src = o[f.k]; } });
      const up = el('input', { type: 'file', accept: 'video/mp4,video/webm,video/quicktime', onchange: async () => {
        const file = up.files[0]; if (!file) return;
        if (file.size > 200 * 1024 * 1024) { status('That video is over 200 MB. Use a shorter one, or paste a YouTube link.'); up.value = ''; return; }
        up.disabled = true;
        try { o[f.k] = url.value = v.src = await sendVideo(file); touch(); status('Video uploaded. Click Save to keep it.'); }
        catch { status('That video did not upload. Try again, or paste a YouTube link.'); } up.disabled = false; up.value = ''; } });
      return el('div', {}, el('div', { className: 'pic' }, v, el('label', { textContent: f.l }, up)), el('label', { textContent: 'Or paste a YouTube or video link' }, url));
    }
    if (f.t === 'list') return listField(o, f);
    if (f.t === 'img') {
      const img = el('img', { src: o[f.k] || '', alt: '' }), url = el('input', { value: o[f.k] || '', oninput: () => { o[f.k] = url.value.trim(); img.src = o[f.k]; touch(); } });
      const up = el('input', { type: 'file', accept: 'image/*', onchange: async () => {
        if (!up.files[0]) return; status('Uploading picture...');
        try { const b = await shrink(up.files[0]); const r = await fetch('/api/image', { method: 'POST', headers: { 'content-type': b.type }, body: b }); if (!r.ok) throw 0;
          o[f.k] = (await r.json()).url; url.value = img.src = o[f.k]; touch(); }
        catch { status('That picture did not upload. Try a JPG or PNG.'); } up.value = ''; } });
      return el('div', {}, el('div', { className: 'pic' }, img, el('label', { textContent: f.l }, up)), el('label', { textContent: 'Or picture link' }, url));
    }
    let i;
    if (f.t === 'pick') { i = el('select'); const opts = f.o.includes(o[f.k] ?? '') ? f.o : [...f.o, o[f.k]]; opts.forEach(v => i.append(new Option(v || 'None', v))); }
    else i = el(f.t === 'area' ? 'textarea' : 'input', f.t === 'area' ? { rows: 4 } : {});
    i.value = o[f.k] ?? ''; i.oninput = () => { o[f.k] = i.value; touch(); };
    return el('label', { textContent: f.l }, i);
  }
  const nameOf = x => (x.name || x.title || x.q || x.text || x.alt || '(empty)') + (x.show === 'no' ? ' (hidden)' : '');
  function listField(o, f) {
    const box = el('div');
    const draw = openId => {
      box.replaceChildren(el('h3', { textContent: f.l }));
      const l = o[f.k] ||= [];
      l.forEach((x, i) => {
        const s = el('summary', { textContent: nameOf(x) }), b = el('div', { className: 'body' }, ...f.f.map(g => field(x, g)));
        b.addEventListener('input', () => { s.textContent = nameOf(x); });
        b.append(el('div', { className: 'btns' }, btn('Move up', () => move(l, i, -1, () => draw(x._id))), btn('Move down', () => move(l, i, 1, () => draw(x._id))),
          btn('Copy', () => { const n = fresh(copy(x)); l.splice(i + 1, 0, n); touch(); draw(n._id); }),
          btn('Delete', () => { if (confirm('Delete "' + nameOf(x) + '"?')) { l.splice(i, 1); touch(); draw(); } }, 'danger')));
        box.append(el('details', { className: 'item', open: x._id === openId }, s, b));
      });
      box.append(btn('Add ' + f.one, () => { const n = fresh({}); f.f.forEach(g => n[g.k] = g.t === 'list' ? [] : g.t === 'pick' ? g.o[0] : ''); l.push(n); touch(); draw(n._id); }));
    };
    draw(); return box;
  }
  function fresh(x) { x._id = 'n' + crypto.randomUUID().slice(0, 8); Object.values(x).forEach(v => Array.isArray(v) && v.forEach(fresh)); return x; }

  // Spanish tab
  const missing = () => [...collectText(c).values()].flatMap(g => [...g]).filter(k => !(c.es?.[k] || spanish[k]));
  function showSpanish() {
    const f = $('#form'), need = missing(), all = collectText(c); c.es ||= {};
    const row = k => { const i = el('textarea', { rows: Math.min(8, Math.ceil(k.length / 45) + 1), value: c.es[k] ?? spanish[k] ?? '', lang: 'es' });
      i.oninput = () => { const v = i.value.trim(); if (v && v !== spanish[k]) c.es[k] = v; else delete c.es[k]; touch(); nav(); }; return el('label', { textContent: k }, i); };
    f.append(el('h2', { textContent: 'Spanish' }), el('p', { className: 'help', textContent: 'Visitors switch with English | Español at the top of the page. The preview shows Spanish while this panel is open. When you change English text elsewhere, it is listed here until you add its Spanish.' }));
    if (need.length) f.append(el('h3', { textContent: `Needs Spanish (${need.length})` }), ...need.map(row));
    else f.append(el('p', { textContent: 'Everything has Spanish wording.' }));
    f.append(el('h3', { textContent: 'All wording' }));
    all.forEach((g, id) => { const l = [...g].filter(k => !need.includes(k)); if (l.length) f.append(el('details', { className: 'item' }, el('summary', { textContent: id === 'application' ? 'Application form' : PANELS[id][0] }), el('div', { className: 'body' }, ...l.map(row)))); });
  }

  // Applications tab
  const ASK = { store: 'Store', language: 'Filled out in', firstName: 'First name', lastName: 'Last name', cell: 'Cell phone', email: 'Email', sex: 'Sex', birthDate: 'Birth date', street: 'Street address', city: 'City', state: 'State', zip: 'ZIP', employer: 'Employer or income source', employerPhone: 'Employer phone', jobTitle: 'Job title', takeHomePay: 'Take home pay', employmentLength: 'Length of employment', payDay: 'Pay day', coFirstName: 'Co-renter first name', coLastName: 'Co-renter last name' };
  for (let n = 1; n < 7; n++) Object.assign(ASK, { ['ref' + n + 'Name']: `Reference ${n} name`, ['ref' + n + 'Phone']: `Reference ${n} phone`, ['ref' + n + 'Relationship']: `Reference ${n} relationship` });
  Object.assign(ASK, { renterOver18: 'Renter agreed, over 18', coRenterOver18: 'Co-renter agreed, over 18' });
  let apps = [], appsNote = 'Loading...';
  const when = a => new Date(a.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  async function loadApps() {
    try { const r = await fetch('/api/applications'); if (r.status === 403) { apps = []; appsNote = 'Only the admin login can see applications.'; } else if (!r.ok) throw 0; else { apps = await r.json(); appsNote = 'No applications yet.'; } }
    catch { appsNote = 'Applications could not be loaded. Click Refresh to try again.'; }
    nav();
  }
  const change = async (a, method) => { const r = await fetch('/api/applications/' + a.id, { method }); if (!r.ok) throw 0; };
  function showApps() {
    const f = $('#form'); f.className = 'app-list';
    f.replaceChildren(el('h2', { textContent: 'Applications' }), el('p', { className: 'help', textContent: 'These hold personal information. Only the admin login can see them. Delete the ones you no longer need.' }),
      el('div', { className: 'btns' }, btn('Refresh', async () => { await loadApps(); showApps(); }), btn('Download spreadsheet', () => {
        const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
        dl('applications.csv', '\ufeff' + [['Received', ...Object.values(ASK)], ...apps.map(a => [when(a), ...Object.keys(ASK).map(k => a.data[k])])].map(l => l.map(cell).join(',')).join('\r\n'), 'text/csv'); })), el('br'));
    if (!apps.length) f.append(el('p', { textContent: appsNote }));
    apps.forEach(a => {
      const tag = el('span', { className: 'new', textContent: 'New' }), s = el('summary', {}, ...(a.read ? [] : [tag]), `${a.data.firstName} ${a.data.lastName}`, el('small', { textContent: `${when(a)} · ${a.data.cell}` }));
      const list = el('dl'); Object.entries(ASK).forEach(([k, l]) => { if (a.data[k]) list.append(el('dt', { textContent: l }), el('dd', { textContent: a.data[k] })); });
      f.append(el('details', { className: 'item', ontoggle: async e => { if (e.target.open && !a.read) { try { await change(a, 'PATCH'); a.read = true; tag.remove(); nav(); } catch { status('Could not mark that application as read.'); } } } }, s,
        el('div', { className: 'body' }, list, el('div', { className: 'btns' }, btn('Delete', async () => { if (!confirm(`Permanently delete the application from ${a.data.firstName} ${a.data.lastName}?`)) return; try { await change(a, 'DELETE'); apps = apps.filter(x => x !== a); appsNote = 'No applications yet.'; nav(); showApps(); } catch { status('That application was not deleted. Try again.'); } }, 'danger')))));
    });
  }

  function open(id) {
    const was = cur; cur = id; const f = $('#form'); f.replaceChildren(); f.scrollTop = 0; f.className = ''; nav();
    if ((was === 'spanish') !== (id === 'spanish')) refresh();
    if (id === 'spanish') { showSpanish(); return; }
    if (id === 'apps') { showApps(); loadApps().then(() => cur === 'apps' && !$('#form details[open]') && showApps()); return; }
    if (id === 'layout') {
      f.append(el('h2', { textContent: 'Section order' }), el('p', { className: 'help', textContent: 'Move sections up or down. Uncheck one to take it off the page.' }));
      c.order.forEach((s, i) => { const k = el('input', { type: 'checkbox', checked: s.on, onchange: () => { s.on = k.checked; touch(); nav(); } });
        const n = PANELS[s.id][0]; const up = btn('↑', () => move(c.order, i, -1, () => open('layout'))), dn = btn('↓', () => move(c.order, i, 1, () => open('layout')));
        up.ariaLabel = 'Move ' + n + ' up'; dn.ariaLabel = 'Move ' + n + ' down'; up.disabled = !i; dn.disabled = i === c.order.length - 1;
        f.append(el('div', { className: 'sect' }, el('label', {}, k, n), up, dn)); });
      f.append(el('h3', { textContent: 'Start over' }), btn('Put everything back to the start', () => { if (confirm('Replace all of your edits with the starting page? Nothing is final until you click Save.')) { c = copy(start); touch(); open('layout'); } }, 'danger'));
    } else if (id === 'notes') {
      f.append(el('h2', { textContent: 'Notes for developers' }), el('p', { className: 'help', textContent: 'These go in the change list. They do not show on the page.' }), field(c, A('notes', 'Notes')));
      f.querySelector('textarea').rows = 14;
    } else { const [t, fs, help] = PANELS[id]; f.append(el('h2', { textContent: t })); if (help) f.append(el('p', { className: 'help', textContent: help })); f.append(...fs.map(g => field(c[id], g)));
      if (id === 'promo') { // copy a product that is already on the page
        const from = [...c.available.items, ...c.deals.items1, ...c.deals.items2].filter((x, i, l) => l.findIndex(y => y.stock === x.stock) === i), pick = el('select', {}, new Option('Choose a product', ''), ...from.map((x, i) => new Option(`${x.name} ($${x.price})`, i)));
        pick.onchange = () => { const x = from[pick.value]; if (!x) return; c.promo.items.push(fresh({ show: 'yes', img: x.img, name: x.name, text: x.brand, price: x.price, terms: `${x.payments} weeks · cash $${x.cash}`, cta: 'Get it now', link: x.link })); touch(); open('promo'); status('Added to promo products. Click Save to keep it.'); };
        f.append(el('h3', { textContent: 'Promote a product from this page' }), el('label', { textContent: 'Product' }, pick));
      } if (ready) send({ goto: id }); }
  }
  function nav() {
    const off = id => c.order.some(s => s.id === id && !s.on);
    const need = missing().length, fresh = apps.filter(a => !a.read).length;
    $('#nav').replaceChildren(btn('Applications' + (fresh ? ` (${fresh} new)` : ''), () => open('apps'), 'apps' + (cur === 'apps' ? ' on' : '')), ...[['layout', 'Section order'], ['menu'], ...c.order.map(s => [s.id]), ['footer'], ['spanish', 'Spanish' + (need ? ` (${need} missing)` : '')], ['notes', 'Notes for developers']].map(([id, t]) => btn(t || PANELS[id][0], () => open(id), (id === cur ? 'on' : '') + (off(id) ? ' off' : ''))));
  }

  // Change list: compares the current content with the original page
  function diff(a, b, fs, where, out) {
    fs.forEach(f => {
      if (f.t !== 'list') { if ((a[f.k] ?? '') !== (b[f.k] ?? '')) out.push(`${where} > ${f.l}\n   Was: ${a[f.k] || '(blank)'}\n   Now: ${String(b[f.k] || '(blank)').startsWith('/api/image/') ? 'New picture, included in the exported page' : b[f.k] || '(blank)'}`); return; }
      const x = a[f.k] || [], y = b[f.k] || [], w = `${where} > ${f.l}`;
      x.filter(i => !y.some(j => j._id === i._id)).forEach(i => out.push(`${w}\n   Deleted: ${nameOf(i)}`));
      y.forEach(j => { const i = x.find(i => i._id === j._id);
        if (i) diff(i, j, f.f, `${w} > ${nameOf(i)}`, out);
        else out.push(`${w}\n   Added: ${nameOf(j)}` + f.f.filter(g => j[g.k] && g.t !== 'list').map(g => `\n      ${g.l}: ${j[g.k]}`).join('') + f.f.filter(g => g.t === 'list').map(g => (j[g.k] || []).map(n => `\n      ${nameOf(n)}: ${n.link || ''}`).join('')).join('')); });
      const kx = x.filter(i => y.some(j => j._id === i._id)).map(i => i._id).join(), ky = y.filter(j => x.some(i => i._id === j._id)).map(j => j._id).join();
      if (kx !== ky) out.push(`${w}\n   New order: ${y.map(nameOf).join(', ')}`);
    });
    return out;
  }
  function changeText() {
    const out = ['New page: Online Application Form\n   Same questions as https://www.texascitypremier.com/application. Connect its Submit button to your own system.'];
    const need = missing(); out.push('New: Spanish version of the page and the application form\n   Visitors choose English or Español in the top bar. Both languages are in the export.' + (need.length ? `\n   Still in English: ${need.join(' / ')}` : ''));
    Object.entries(PANELS).forEach(([id, [t, fs]]) => { if (!original[id]) { if (c.order.find(s => s.id === id).on) out.push(`New section: ${t}` + fs.map(g => g.t === 'list' ? (c[id][g.k] || []).filter(x => x.show !== 'no').map(x => x.video === undefined ? `\n   Product: ${x.name}, $${x.price} a week${x.terms ? ', ' + x.terms : ''}\n      ${x.text}\n      ${x.link}` : `\n   Video: ${x.title} (${/^\/api/.test(x.video) ? 'file included in the export' : /^\/videos/.test(x.video) ? 'example, to be replaced' : x.video})`).join('') : `\n   ${g.l}: ${g.t === 'video' ? (/^\/api/.test(c[id][g.k]) ? 'file included in the export' : /^\/videos/.test(c[id][g.k]) ? 'example, to be replaced' : c[id][g.k]) : c[id][g.k]}`).join('')); return; } diff(original[id], c[id], fs, t, out); });
    original.order.forEach(o => { if (o.on && !c.order.find(s => s.id === o.id).on) out.push(`${PANELS[o.id][0]}\n   Take this section off the page`); });
    if (start.order.map(o => o.id).join() !== c.order.map(o => o.id).join()) out.push('New section order\n   ' + c.order.filter(o => o.on).map((o, i) => `${i + 1}. ${PANELS[o.id][0]}`).join('\n   '));
    return 'Requested changes: https://www.premierrents.com/locations/texas-city-tx\n\n' + (out.length ? out.map((x, i) => `${i + 1}. ${x}`).join('\n\n') : 'No changes yet.') + (c.notes?.trim() ? '\n\nNOTES\n' + c.notes.trim() : '') + '\n';
  }

  $('#save').onclick = async () => {
    const b = $('#save'), sent = JSON.stringify(c); b.disabled = true; status('Saving...');
    try {
      const r = await fetch('/api/content', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-rev': rev || '' }, body: sent });
      if (r.status === 409) status('Someone else saved since you opened this. Export your work, then refresh.');
      else if (r.status === 403) status('This login can only view. Sign in as admin to save.');
      else if (!r.ok) throw 0;
      else { rev = (await r.json()).rev; dirty = JSON.stringify(c) !== sent; status(dirty ? 'You have unsaved changes' : 'Saved'); }
    } catch { status('Not saved. Check your connection and try again.'); }
    b.disabled = false;
  };
  $('#changes').onclick = () => { $('#dlg textarea').value = changeText(); $('#dlg').showModal(); };
  $('#close').onclick = () => $('#dlg').close();
  $('#copy').onclick = async () => { await navigator.clipboard.writeText($('#dlg textarea').value); $('#copy').textContent = 'Copied'; };
  $('#toggle').onclick = () => { $('#toggle').textContent = document.body.classList.toggle('show') ? 'Back to editing' : 'Show preview'; };
  const dl = (n, s, t) => { const a = el('a', { href: URL.createObjectURL(new Blob([s], { type: t })), download: n }); a.click(); };
  async function wholeVideo(p) { // uploaded videos come back in pieces
    const parts = []; let at = 0, size = Infinity, type = '';
    while (at < size) { const r = await fetch(p, { headers: { range: `bytes=${at}-` } }); if (!r.ok) throw 0; const b = await r.blob(); type = r.headers.get('content-type'); parts.push(b); at += b.size; size = r.status === 206 ? +r.headers.get('content-range').split('/')[1] : at; }
    return new Blob(parts, { type });
  }
  $('#export').onclick = async () => {
    status('Building the files...');
    try {
      const get = async p => { const r = await fetch(p); if (!r.ok) throw 0; return r; };
      const css = await (await get('/assets/site.css')).text(), js = await (await get('/assets/carousel.js')).text();
      const both = (l, app) => { setLanguage(l, { ...spanish, ...c.es }); const h = renderPage(c, app && renderApplication(false)); setLanguage('en'); return h; };
      const CUT = '<!--NEXT FILE-->'; // the four pages are prepared together so they share pictures and videos
      let html = [both('en'), both('en', true), both('es'), both('es', true)].join(CUT);
      for (const p of new Set(html.match(/\/api\/image\/[\w-]+/g) || [])) { // put uploaded pictures inside the file
        const b = await (await get(p)).blob(); const d = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); html = html.replaceAll(p, d); }
      const vids = [...new Set(html.match(/src="\/(?:api\/video|videos)\/[\w.-]+/g) || [])].map(x => x.slice(5)), files = [];
      for (const [i, p] of vids.entries()) { status(`Collecting videos: ${i + 1} of ${vids.length}`);
        const b = await wholeVideo(p), n = `texas-city-video-${i + 1}.${/webm/.test(b.type) ? 'webm' : /quicktime/.test(b.type) ? 'mov' : 'mp4'}`; html = html.replaceAll(p, n); files.push([n, b]); }
      const pages = html.split(CUT), names = ['texas-city-page.html', 'texas-city-application.html', 'texas-city-page-spanish.html', 'texas-city-application-spanish.html'];
      const wrap = (html, t, l) => `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n<title>DRAFT: Texas City, TX ${t}</title>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800&family=Kaushan+Script&display=swap">\n<style>\n${css}</style>\n</head>\n<body>\n${html}\n<script>\n${js}<\/script>\n</body>\n</html>\n`;
      const links = (h, i) => h.replaceAll('href="/application/"', `href="${names[i > 1 ? 3 : 1]}"`).replaceAll('href="?lang=es"', `href="${names[i % 2 ? 3 : 2]}"`).replaceAll('href="?lang=en"', `href="${names[i % 2 ? 1 : 0]}"`);
      files.unshift(...pages.map((h, i) => [names[i], wrap(links(h, i), i % 2 ? 'application' : 'store page', i > 1 ? 'es' : 'en')]), ['texas-city-change-list.txt', changeText()]);
      for (const [n, d] of files) { dl(n, d, 'application/octet-stream'); await new Promise(r => setTimeout(r, 500)); }
      status(files.length + ' files downloaded. Keep them together in one folder.');
    } catch { status('The export did not finish. Try again.'); }
  };
  status(rev ? '' : 'Showing the original page'); open('layout'); loadApps(); setInterval(loadApps, 120000);
})();
