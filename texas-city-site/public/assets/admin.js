(async function () {
  const $ = s => document.querySelector(s), copy = o => JSON.parse(JSON.stringify(o));
  const T = (k, l) => ({ k, l }), A = (k, l) => ({ k, l, t: 'area' }), I = (k, l) => ({ k, l, t: 'img' }), O = (k, l, o) => ({ k, l, t: 'pick', o }), L = (k, l, one, f) => ({ k, l, t: 'list', one, f });
  const link = T('link', 'Link'), text = T('text', 'Text');
  const product = [I('img', 'Photo'), T('name', 'Product name'), T('brand', 'Brand'), T('price', 'Weekly price ($)'), T('payments', 'Number of payments'), T('cash', 'Cash price ($)'), T('stock', 'Stock number'), O('cond', 'Condition', ['New', 'Used', '']), O('badge', 'Extra label', ['', 'Most rented', 'Clearance', 'Special']), link];
  // What each panel can edit. k = name in the saved content, l = label shown here.
  const PANELS = {
    menu: ['Top bar and menu', [I('logo', 'Logo'), T('storeName', 'Store name in top bar'), T('search', 'Search box hint'), L('top', 'Top bar links', 'link', [text, link]), L('items', 'Menu items', 'menu item', [text, link, T('count', 'Number bubble (optional)'), O('gold', 'Gold text', ['', 'yes'])])]],
    store: ['Store info', [T('title', 'Heading'), T('city', 'City (blue text)'), A('intro', 'Description'), T('address', 'Address'), T('phone', 'Phone'), T('hours', 'Hours label'), T('brand', 'Small text above heading'), T('rating', 'Google rating'), T('ratingText', 'Review count')], 'The phone, address and hours also appear in the Questions and About panels. Change them there too.'],
    banners: ['Banners and promos', [L('items', 'Banners', 'banner', [I('img', 'Banner picture (3 times as wide as tall)'), T('alt', 'Description of the picture'), link]), L('promos', 'Promo cards', 'promo card', [T('eye', 'Small heading'), T('title', 'Title'), A('text', 'Text'), T('cta', 'Link text'), link])]],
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
  let c, original, rev = null, dirty = false, cur = 'layout', ready = false;

  try {
    original = await (await fetch('/content/original.json')).json();
    const r = await fetch('/api/content');
    if (r.status === 204) c = copy(original);
    else if (r.ok) { c = await r.json(); rev = r.headers.get('x-rev'); }
    else throw 0;
  } catch { status('Your content could not be loaded. Refresh to try again.'); $('#save').disabled = $('#export').disabled = $('#changes').disabled = true; return; }

  const send = m => $('#preview').contentWindow.postMessage(m, location.origin);
  const refresh = () => ready && send({ content: c });
  const touch = () => { dirty = true; status('You have unsaved changes'); refresh(); };
  addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; if (e.data.ready) { ready = true; refresh(); } if (PANELS[e.data.open]) { document.body.classList.remove('show'); open(e.data.open); } });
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
  function field(o, f) {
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
  const nameOf = x => x.name || x.title || x.q || x.text || x.alt || '(empty)';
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

  function open(id) {
    cur = id; const f = $('#form'); f.replaceChildren(); f.scrollTop = 0; nav();
    if (id === 'layout') {
      f.append(el('h2', { textContent: 'Section order' }), el('p', { className: 'help', textContent: 'Move sections up or down. Uncheck one to take it off the page.' }));
      c.order.forEach((s, i) => { const k = el('input', { type: 'checkbox', checked: s.on, onchange: () => { s.on = k.checked; touch(); nav(); } });
        const n = PANELS[s.id][0]; const up = btn('↑', () => move(c.order, i, -1, () => open('layout'))), dn = btn('↓', () => move(c.order, i, 1, () => open('layout')));
        up.ariaLabel = 'Move ' + n + ' up'; dn.ariaLabel = 'Move ' + n + ' down'; up.disabled = !i; dn.disabled = i === c.order.length - 1;
        f.append(el('div', { className: 'sect' }, el('label', {}, k, n), up, dn)); });
      f.append(el('h3', { textContent: 'Start over' }), btn('Put everything back to the original', () => { if (confirm('Replace all of your edits with the original page? Nothing is final until you click Save.')) { c = copy(original); touch(); open('layout'); } }, 'danger'));
    } else if (id === 'notes') {
      f.append(el('h2', { textContent: 'Notes for developers' }), el('p', { className: 'help', textContent: 'These go in the change list. They do not show on the page.' }), field(c, A('notes', 'Notes')));
      f.querySelector('textarea').rows = 14;
    } else { const [t, fs, help] = PANELS[id]; f.append(el('h2', { textContent: t })); if (help) f.append(el('p', { className: 'help', textContent: help })); f.append(...fs.map(g => field(c[id], g))); if (ready) send({ goto: id }); }
  }
  function nav() {
    const off = id => c.order.some(s => s.id === id && !s.on);
    $('#nav').replaceChildren(...[['layout', 'Section order'], ['menu'], ...c.order.map(s => [s.id]), ['footer'], ['notes', 'Notes for developers']].map(([id, t]) => btn(t || PANELS[id][0], () => open(id), (id === cur ? 'on' : '') + (off(id) ? ' off' : ''))));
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
    const out = [];
    Object.entries(PANELS).forEach(([id, [t, fs]]) => diff(original[id], c[id], fs, t, out));
    original.order.forEach(o => { if (o.on && !c.order.find(s => s.id === o.id).on) out.push(`${PANELS[o.id][0]}\n   Take this section off the page`); });
    if (original.order.map(o => o.id).join() !== c.order.map(o => o.id).join()) out.push('New section order\n   ' + c.order.filter(o => o.on).map((o, i) => `${i + 1}. ${PANELS[o.id][0]}`).join('\n   '));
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
  $('#export').onclick = async () => {
    status('Building the files...');
    try {
      const get = async p => { const r = await fetch(p); if (!r.ok) throw 0; return r; };
      const css = await (await get('/assets/site.css')).text(), js = await (await get('/assets/carousel.js')).text();
      let html = renderPage(c);
      for (const p of new Set(html.match(/\/api\/image\/[\w-]+/g) || [])) { // put uploaded pictures inside the file
        const b = await (await get(p)).blob(); const d = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); html = html.replaceAll(p, d); }
      dl('texas-city-page.html', `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n<title>DRAFT: Texas City, TX store page</title>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800&display=swap">\n<style>\n${css}</style>\n</head>\n<body>\n${html}\n<script>\n${js}<\/script>\n</body>\n</html>\n`, 'text/html');
      setTimeout(() => dl('texas-city-change-list.txt', changeText(), 'text/plain'), 500);
      status('Two files downloaded: the page and the change list');
    } catch { status('The export did not finish. Try again.'); }
  };
  status(rev ? '' : 'Showing the original page'); open('layout');
})();
