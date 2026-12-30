(async function () {
  const $ = s => document.querySelector(s), copy = o => JSON.parse(JSON.stringify(o));
  const T = (k, l) => ({ k, l }), A = (k, l) => ({ k, l, t: 'area' }), I = (k, l) => ({ k, l, t: 'img' }), O = (k, l, o) => ({ k, l, t: 'pick', o }), L = (k, l, one, f) => ({ k, l, t: 'list', one, f });
  const V = (k, l) => ({ k, l, t: 'video' });
  const D = (k, l) => ({ k, l, t: 'date' }), DATES = [D('start', 'First day to show (optional)'), D('end', 'Last day to show (optional)')];
  const link = T('link', 'Link'), text = T('text', 'Text');
  const product = [I('img', 'Photo'), T('name', 'Product name'), T('brand', 'Brand'), T('price', 'Weekly price ($)'), T('payments', 'Number of payments'), T('cash', 'Cash price ($)'), T('stock', 'Stock number'), O('cond', 'Condition', ['New', 'Used', '']), O('badge', 'Extra label', ['', 'Most rented', 'Clearance', 'Special']), link];
  // What each panel can edit. k = name in the saved content, l = label shown here.
  const PANELS = {
    menu: ['Top bar and menu', [I('logo', 'Logo'), T('storeName', 'Store name in top bar'), T('search', 'Search box hint'), L('top', 'Top bar links', 'link', [text, link]), L('items', 'Menu items', 'menu item', [text, link, T('count', 'Number bubble (optional)'), O('gold', 'Gold text', ['', 'yes'])])]],
    store: ['Store info', [T('title', 'Heading'), T('city', 'City (blue text)'), A('intro', 'Description'), T('address', 'Address'), T('phone', 'Phone'), T('hours', 'Hours label'), T('brand', 'Small text above heading'), T('rating', 'Google rating'), T('ratingText', 'Review count'), T('apply', 'Application button text'), T('applyLink', 'Application button link')], 'The phone, address and hours also appear in the Questions and About panels. Change them there too.'],
    banners: ['Banners and promos', [L('items', 'Banners', 'banner', [I('img', 'Banner picture (3 times as wide as tall)'), T('alt', 'Description of the picture'), link, ...DATES]), L('promos', 'Promo cards', 'promo card', [T('eye', 'Small heading'), T('title', 'Title'), A('text', 'Text'), T('cta', 'Link text'), link, ...DATES])], 'Add a first and last day and it comes on and goes off by itself.'],
    promo: ['Promo products', [T('title', 'Heading'), L('items', 'Promo products', 'promo product', [O('show', 'Show on homepage', ['yes', 'no']), I('img', 'Photo'), T('name', 'Product name'), A('text', 'Short description'), T('price', 'Weekly price ($)'), T('terms', 'Term and cash price, such as 78 weeks · cash $779.99'), T('cta', 'Button text'), link, ...DATES])], 'Set "Show on homepage" to no to hide a product without deleting it. Show the term and cash price whenever you show a weekly price.'],
    whatsnew: ["What's new videos", [T('script', 'Heading, first line'), T('title', 'Heading, second line'), L('items', 'Videos', 'video', [V('video', 'Upload a video'), T('title', 'Caption'), ...DATES])], 'The videos here now are examples. Open one to replace it. MP4 files work best, up to 200 MB.'],
    perks: ['Want perks', [T('title', 'Heading'), T('script', 'Script line'), V('video', 'Upload a video'), T('cta', 'Button text'), link], 'The video here now is an example. MP4 files work best, up to 200 MB.'],
    announce: ['Announcement bar', [L('items', 'Announcements', 'announcement', [O('show', 'Show on page', ['yes', 'no']), T('text', 'Message'), T('cta', 'Link text (optional)'), link, O('color', 'Color', ['Gold', 'Navy', 'Red']), ...DATES])], 'One line across the very top of the page. If more than one is on for the same day, the first in the list shows.'],
    deal: ['Deal of the week', [T('title', 'Label'), I('img', 'Photo'), T('name', 'Product name'), A('text', 'Description'), T('price', 'Weekly price ($)'), T('was', 'Regular weekly price ($, optional)'), T('terms', 'Term and cash price, such as 78 weeks · cash $779.99'), O('mode', 'Show', ['Countdown', 'Quantity left', 'Countdown and quantity', 'Neither']), D('endDay', 'Last day of the deal'), { k: 'endTime', l: 'Ends at (Texas City time)', t: 'time' }, { k: 'left', l: 'Quantity left', t: 'number' }, { k: 'total', l: 'Quantity you started with (draws the bar)', t: 'number' }, O('after', 'When time runs out or it sells out', ['Hide the deal', 'Keep it and say it ended']), T('cta', 'Button text'), link], 'Update the quantity when one goes out the door. Only enter a regular price you really charge.'],
    game: ['Game', [T('title', 'Heading'), A('text', 'Instructions'), { k: 'own', l: 'Your own game (one HTML file, up to 4 MB)', t: 'game' }, O('theme', 'Built-in game', ['Snowman in the trees', 'Star in the gift boxes']), I('hidePic', 'Built-in game: hiding place picture (optional)'), I('findPic', 'Built-in game: picture to find (optional)'), L('prizes', 'Prizes', 'prize', [T('title', 'Prize'), { k: 'odds', l: 'Chance of winning: 1 in how many? Leave blank for "everyone else"', t: 'number' }]), O('showOdds', 'Show the chances to players', ['no', 'yes']), O('again', 'The same phone number can play', ['Once per promotion', 'Once a day', 'Once a week', 'Once a month']), L('promos', 'Promotions', 'promotion', [T('name', 'Promotion name'), D('start', 'First day (everyone can play again starting this day)')]), A('fine', 'Small text under the prize'), A('rules', 'Rules (one per line)'), T('cta', 'Button text'), link], 'Players enter a name and phone number first. Each one shows up under Game entries. Have Premier approve the prizes and rules.'],
    heroes: ['Hero discount', [T('title', 'Heading'), A('text', 'Text'), L('items', 'Offers', 'offer', [T('title', 'Who it is for'), A('text', 'Offer')]), T('note', 'Small text below'), T('cta', 'Button text'), link], 'The offers here now are examples. Replace them with offers Premier has approved.'],
    events: ['Events and giveaways', [T('title', 'Heading'), L('items', 'Events and giveaways', 'event or giveaway', [O('type', 'Type', ['Event', 'Giveaway']), T('title', 'Title'), D('date', 'Date'), T('time', 'Time'), T('place', 'Place'), A('text', 'Details'), I('img', 'Picture (optional)'), A('rules', 'Rules (for giveaways)'), T('cta', 'Button text (optional)'), link, ...DATES])], 'An event comes off the page after its date. Have Premier approve giveaway rules first.'],
    photos: ['Delivery photos', [T('title', 'Heading'), A('text', 'Text (optional)'), { ...L('items', 'Photos', 'photo', [O('ok', 'Customer agreed to this photo', ['no', 'yes']), I('img', 'Photo'), T('title', 'Caption')]), bulk: 'img' }], 'A photo shows on the page only after you set "Customer agreed to this photo" to yes. Leave out names, addresses and license plates.'],
    team: ['Meet the team', [T('title', 'Heading'), A('text', 'Text'), L('items', 'People', 'person', [I('img', 'Photo'), T('name', 'Name'), T('role', 'Job'), A('text', 'About them')])]],
    service: ['Service request box', [T('title', 'Heading'), A('text', 'Text'), T('cta', 'Button text')], 'This box links to the service form. The requests people send are under Service requests at the top of the menu.'],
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
  const ICONS = {
    home: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z', apps: 'M4 4h16v16H4zM4 14h5l1 2h4l1-2h5', svc: 'M14 6a4 4 0 0 1 5-3l-3 3 2 2 3-3a4 4 0 0 1-5 6l-8 9-3-3 9-8a4 4 0 0 1 0-3z', layout: 'M4 5h16M4 12h16M4 19h16', menu: 'M3 5h18v5H3zM3 14h18M3 19h12', store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6', footer: 'M3 4h18v16H3zM3 15h18',
    pages: 'M6 3h8l5 5v13H6zM14 3v5h5M12 18v-6M9.500 14.500L12 12l2.500 2.500',
    announce: 'M4 10v4h4l8 5V5l-8 5zM19 9c1.500 2 1.500 4 0 6M7 14l1 6h3', deal: 'M12 6a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zM12 10v4l3 2M9 2h6',
    banners: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5', promo: 'M3 12V4h8l10 10-8 8zM7.500 8.500h.01', game: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-5 0-6-4-3-4 2 0 3 4 3 4s1-4 3-4c3 0 2 4-3 4z', heroes: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', perks: 'M12 3l3 6 6 1-4.500 4.500L18 21l-6-3-6 3 1.500-6.500L3 10l6-1z', events: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5', whatsnew: 'M3 5h18v14H3zM10 9l5 3-5 3z',
    categories: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', available: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', deals: 'M5 19L19 5M7.500 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM16.500 14a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', brands: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 14l-2 7 5-2 5 2-2-7',
    reviews: 'M4 4h16v12H9l-5 4zM8 9h8M8 12h5', photos: 'M3 7h5l2-3h4l2 3h5v13H3zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', team: 'M9 4a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2 20c0-4 3-6 7-6s7 2 7 6M16 5a3 3 0 0 1 0 6M18 14c3 1 4 3 4 6', about: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01', how: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', faq: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-1 .5-1 1-1 1.700M12 16.500h.01', delivery: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', legal: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
    spanish: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', notes: 'M4 20l1-5L16 4l4 4L9 19z' };
  ICONS.service = ICONS.svc; ICONS.plays = ICONS.game;
  const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[id] || ICONS.about}"/></svg>`;
  const GROUPS = [['', ['home']], ['Inbox', ['apps', 'svc', 'plays', 'pages']], ['Page', ['layout', 'menu', 'store', 'footer']], ['Promotions', ['announce', 'deal', 'banners', 'promo', 'game', 'heroes', 'perks', 'events', 'whatsnew']], ['Products', ['categories', 'available', 'deals', 'brands']], ['People and trust', ['reviews', 'photos', 'team', 'about']], ['Information', ['how', 'faq', 'delivery', 'service', 'legal']], ['Finish', ['spanish', 'notes']]];
  const status = m => { const s = $('#status'); s.textContent = m; s.className = /unsaved|Click Save/.test(m) ? 'warn' : /not |over 200|Someone/.test(m) ? 'bad' : /^Saved|saved$|downloaded|will review|taken down$|Page deleted$/.test(m) ? 'ok' : ''; };
  let previewDay = '', spanish, c, original, start, rev = null, dirty = false, cur = 'home', ready = false;

  try {
    original = await (await fetch('/content/original.json')).json();
    const extra = await (await fetch('/content/additions.json')).json();
    spanish = await (await fetch('/content/spanish.json')).json();
    start = upgrade(copy(original), extra);
    const r = await fetch('/api/content');
    if (r.status === 204) c = copy(start);
    else if (r.ok) { c = upgrade(await r.json(), extra); rev = r.headers.get('x-rev'); }
    else throw 0;
    // The chances are kept out of the page's own files so players cannot look them up.
    [start, c].forEach(x => x.game.prizes.forEach(p => { p.odds ??= { g1: '100', g2: '50' }[p._id] || ''; }));
  } catch { status('Your content could not be loaded. Refresh to try again.'); $('#save').disabled = $('#export').disabled = $('#changes').disabled = true; return; }

  const send = m => $('#preview').contentWindow.postMessage(m, location.origin);
  const refresh = () => ready && send({ content: c, lang: cur === 'spanish' ? 'es' : 'en', dict: { ...spanish, ...c.es }, today: previewDay });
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
  async function sendImage(file) {
    const b = await shrink(file), r = await fetch('/api/image', { method: 'POST', headers: { 'content-type': b.type }, body: b }); if (!r.ok) throw 0;
    return (await r.json()).url;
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
    if (f.t === 'game') {
      const box = el('div', { className: 'card gap0' }), up = el('input', { type: 'file', accept: '.html,.htm,text/html', onchange: async () => {
        const file = up.files[0]; if (!file) return; up.value = '';
        if (!/\.html?$/i.test(file.name) || file.size > 4e6) { status('That file was not used. Choose one .html file under 4 MB.'); return; }
        status('Uploading game...');
        try { const html = await file.text(), r = await fetch('/api/game-file', { method: 'POST', headers: { 'content-type': 'text/html' }, body: html }); if (!r.ok) throw 0;
          o.own = (await r.json()).url; o.ownName = file.name; touch(); draw([...(html.includes('game-finished') ? [] : ['This game does not tell the site when it is finished. Players will click "Finished? Show my prize" instead.']), ...lookOver(html)]); status('Game uploaded. Click Save to put it on the page.'); }
        catch { status('That game was not uploaded. Try again.'); } } });
      const draw = (notes = []) => box.replaceChildren(el('b', { textContent: o.own ? 'Using your game: ' + (o.ownName || 'uploaded file') : 'Using the built-in game' }), el('label', { textContent: f.l }, up), ...notes.map(n => el('p', { className: 'flag', textContent: n })),
        el('div', { className: 'btns' }, ...(o.own ? [el('a', { className: 'button', href: o.own, target: '_blank', rel: 'noopener', textContent: 'Try your game' }), btn('Go back to the built-in game', () => { o.own = ''; o.ownName = ''; touch(); draw(); })] : []), el('a', { className: 'button', href: '/games/starter-game.html', download: 'starter-game.html', textContent: 'Download a starter game' })));
      draw(); return box;
    }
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
        try { o[f.k] = await sendImage(up.files[0]); url.value = img.src = o[f.k]; touch(); }
        catch { status('That picture did not upload. Try a JPG or PNG.'); } up.value = ''; } });
      return el('div', {}, el('div', { className: 'pic' }, img, el('label', { textContent: f.l }, up)), el('label', { textContent: 'Or picture link' }, url));
    }
    let i;
    if (f.t === 'pick') { i = el('select'); const opts = f.o.includes(o[f.k] ?? '') ? f.o : [...f.o, o[f.k]]; opts.forEach(v => i.append(new Option(v || 'None', v))); }
    else i = el(f.t === 'area' ? 'textarea' : 'input', f.t === 'area' ? { rows: 4 } : f.t === 'date' || f.t === 'time' ? { type: f.t } : f.t === 'number' ? { type: 'number', min: 0, step: 1 } : {});
    i.value = o[f.k] ?? ''; i.oninput = () => { o[f.k] = i.value; touch(); };
    return el('label', { textContent: f.l }, i);
  }
  const plain = x => x.name || x.title || x.q || x.text || x.alt || '(empty)';
  const niceDay = d => new Date(d + 'T12:00:00').toLocaleDateString([], { month: 'short', day: 'numeric' });
  const tagOf = x => x.show === 'no' ? ['Hidden', 'gray'] : x.ok === 'no' ? ['Needs permission', 'warn'] : x.start && x.start > siteToday() ? ['Starts ' + niceDay(x.start), ''] : (x.end || x.date) && (x.end || x.date) < siteToday() ? ['Ended', 'gray'] : x.end ? ['Until ' + niceDay(x.end), 'ok'] : null;
  const nameOf = x => plain(x) + (tagOf(x) ? ` (${tagOf(x)[0].toLowerCase()})` : '');
  const summary = (s, x, f) => { const g = tagOf(x), pic = f.f.find(h => h.t === 'img'); s.replaceChildren(...(pic ? [x[pic.k] ? el('img', { className: 'thumb', src: x[pic.k], alt: '' }) : el('span', { className: 'thumb' })] : []), el('span', { className: 'n', textContent: plain(x) }), ...(g ? [el('span', { className: 'chip ' + g[1], textContent: g[0] })] : [])); return s; };
  function listField(o, f) {
    const box = el('div');
    const draw = openId => {
      box.replaceChildren(el('h3', { textContent: f.l }));
      const l = o[f.k] ||= [];
      l.forEach((x, i) => {
        const s = summary(el('summary'), x, f), b = el('div', { className: 'body' }, ...f.f.map(g => field(x, g)));
        b.addEventListener('input', () => summary(s, x, f)); b.addEventListener('change', () => summary(s, x, f));
        b.append(el('div', { className: 'btns' }, btn('Move up', () => move(l, i, -1, () => draw(x._id))), btn('Move down', () => move(l, i, 1, () => draw(x._id))),
          btn('Copy', () => { const n = fresh(copy(x)); l.splice(i + 1, 0, n); touch(); draw(n._id); }),
          btn('Delete', () => { if (confirm('Delete "' + nameOf(x) + '"?')) { l.splice(i, 1); touch(); draw(); } }, 'danger')));
        box.append(el('details', { className: 'item', open: x._id === openId }, s, b));
      });
      if (f.bulk) { const up = el('input', { type: 'file', accept: 'image/*', multiple: true, onchange: async () => {
        const files = [...up.files]; let bad = 0; up.disabled = true;
        for (const [i, x] of files.entries()) { status(`Uploading ${i + 1} of ${files.length}`); try { const n = fresh({}); f.f.forEach(g => n[g.k] = g.t === 'pick' ? g.o[0] : ''); n[f.bulk] = await sendImage(x); l.push(n); } catch { bad++; } }
        touch(); draw(); status(bad ? `${bad} of ${files.length} did not upload. Try JPG or PNG.` : 'Photos uploaded. Click Save to keep them.'); } });
        box.append(el('label', { textContent: 'Upload several at once' }, up)); }
      box.append(btn('Add ' + f.one, () => { const n = fresh({}); f.f.forEach(g => n[g.k] = g.t === 'list' ? [] : g.t === 'pick' ? g.o[0] : ''); l.push(n); touch(); draw(n._id); }, 'add'));
    };
    draw(); return box;
  }
  function fresh(x) { x._id = 'n' + crypto.randomUUID().slice(0, 8); Object.values(x).forEach(v => Array.isArray(v) && v.forEach(fresh)); return x; }

  function phead(id, title, help) {
    const o = c.order.find(s => s.id === id), box = el('div', {}, el('h2', { textContent: title })); if (help) box.append(el('p', { textContent: help }));
    const n = el('div', { className: 'phead' }, el('i', { innerHTML: icon(id) }), box);
    if (o) { const k = el('input', { type: 'checkbox', className: 'sw', checked: o.on, onchange: () => { o.on = k.checked; touch(); nav(); } }); n.append(el('label', { className: 'switch' }, k, 'On page')); }
    return n;
  }

  // Overview
  const SAMPLE = /EXAMPLE|\/videos\/|\/photos\/example|Team member|Add a sentence about|Put the approved|Tell people what is|Say what the prize/;
  const showing = () => c.order.filter(o => o.on);
  function showHome() {
    const f = $('#form'), need = missing().length, rows = (...k) => el('div', { className: 'rows' }, ...k);
    const row = (id, a, b, go) => { const n = el('button', { type: 'button', onclick: () => open(go || id) }); n.innerHTML = icon(id); n.append(el('span', {}, a, ...(b ? [el('small', { textContent: b })] : []))); return n; };
    const stat = (n, t, id, hot) => { const x = el('button', { type: 'button', onclick: () => open(id), className: hot ? 'hot' : '' }); x.append(el('b', { textContent: n }), el('span', { textContent: t })); return x; };
    const fresh = b => b.list.filter(a => !a.read).length, na = fresh(INBOX.apps), ns = fresh(INBOX.svc);
    f.replaceChildren(phead('home', 'Overview', 'What is new and what still needs your attention.'),
      el('div', { className: 'stats' }, stat(na, na === 1 ? 'new application' : 'new applications', 'apps', na), stat(ns, ns === 1 ? 'new service request' : 'new service requests', 'svc', ns), stat(showing().length, `of ${c.order.length} sections turned on`, 'layout'), stat(need, 'phrases need Spanish', 'spanish')));
    const mail = Object.entries(INBOX).flatMap(([id, b]) => b.list.map(a => [id, b, a])).sort((x, y) => y[2].at.localeCompare(x[2].at)).slice(0, 4);
    f.append(el('h3', { textContent: 'Latest from customers' }), rows(...(mail.length ? mail.map(([id, b, a]) => row(id, b.who(a.data), `${b.one[0].toUpperCase() + b.one.slice(1)} · ${when(a)}`)) : [el('p', { textContent: INBOX.apps.note.startsWith('Only') ? 'Only the admin login can see what customers send.' : 'Nothing yet. Applications and service requests show up here.' })])));
    if (waiting().length) f.append(el('h3', { textContent: 'Pages waiting for approval' }), rows(...waiting().slice(0, 5).map(p => row('pages', p.title, `From ${p.from} · ${when(p)}`))));
    const todo = [...(SAMPLE.test(JSON.stringify(c.announce.items.filter(x => x.show !== 'no'))) ? [{ id: 'announce' }] : []), ...showing().filter(o => SAMPLE.test(JSON.stringify(c[o.id])))];
    f.append(el('h3', { textContent: 'Still has examples' }), rows(...(todo.length ? todo.map(o => row(o.id, PANELS[o.id][0], 'Replace the examples or turn this section off')) : [el('p', { textContent: 'All examples are replaced.' })])));
    const t = siteToday(), soon = [];
    c.order.forEach(o => { if (!o.on) return; const add = (x, n) => { if (x.start > t) soon.push([x.start, o.id, n, 'Starts ' + niceDay(x.start)]); else if (x.end >= t) soon.push([x.end, o.id, n, 'Last day ' + niceDay(x.end)]); }; add(o, PANELS[o.id][0]); Object.values(c[o.id]).forEach(l => Array.isArray(l) && l.forEach(x => x.show !== 'no' && add(x, plain(x)))); });
    if (c.order.find(o => o.id === 'deal').on && /count/i.test(c.deal.mode) && c.deal.endDay >= t) soon.push([c.deal.endDay, 'deal', c.deal.name, 'Deal ends ' + niceDay(c.deal.endDay)]);
    c.announce.items.forEach(x => { if (x.show === 'no') return; if (x.start > t) soon.push([x.start, 'announce', x.text, 'Starts ' + niceDay(x.start)]); else if (x.end >= t) soon.push([x.end, 'announce', x.text, 'Last day ' + niceDay(x.end)]); });
    if (soon.length) f.append(el('h3', { textContent: 'Schedule' }), rows(...soon.sort((a, b) => a[0].localeCompare(b[0])).slice(0, 8).map(([, id, n, d]) => row(id, n, d))));
  }

  // Spanish tab
  const missing = () => [...collectText(c).values()].flatMap(g => [...g]).filter(k => !(c.es?.[k] || spanish[k]));
  function showSpanish() {
    const f = $('#form'), need = missing(), all = collectText(c); c.es ||= {};
    const row = k => { const i = el('textarea', { rows: Math.min(8, Math.ceil(k.length / 45) + 1), value: c.es[k] ?? spanish[k] ?? '', lang: 'es' });
      i.oninput = () => { const v = i.value.trim(); if (v && v !== spanish[k]) c.es[k] = v; else delete c.es[k]; touch(); nav(); }; return el('label', { textContent: k }, i); };
    f.append(phead('spanish', 'Spanish', 'Visitors switch with English | Español at the top of the page. The preview shows Spanish while this panel is open. When you change English text elsewhere, it is listed here until you add its Spanish.'));
    if (need.length) f.append(el('h3', { textContent: `Needs Spanish (${need.length})` }), ...need.map(row));
    else f.append(el('p', { textContent: 'Everything has Spanish wording.' }));
    f.append(el('h3', { textContent: 'All wording' }));
    all.forEach((g, id) => { const l = [...g].filter(k => !need.includes(k)); if (l.length) f.append(el('details', { className: 'item' }, el('summary', { textContent: id === 'application' ? 'Application form' : id === 'request' ? 'Service request form' : PANELS[id][0] }), el('div', { className: 'body' }, ...l.map(row)))); });
  }

  // Page uploads
  const PG = { list: [], admin: false, note: 'Loading...' };
  const waiting = () => PG.list.filter(p => p.status === 'Waiting');
  async function loadPages() {
    try { const r = await fetch('/api/pages'); if (!r.ok) throw 0; const d = await r.json(); PG.list = d.pages; PG.admin = d.admin; PG.note = 'No pages have been sent in yet.'; }
    catch { PG.note = 'Page uploads could not be loaded. Click Refresh to try again.'; }
    nav(); if (cur === 'home') showHome();
  }
  const slugOf = s => s.normalize('NFKD').toLowerCase().replace(/\.html?$/, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '-').slice(0, 60).replace(/-$/, '');
  // Points out anything the admin should look at before saying yes. DOMParser does not run the page.
  function lookOver(html) {
    const d = new DOMParser().parseFromString(html, 'text/html'), out = [], all = s => [...d.querySelectorAll(s)];
    if (all('input[type=password]').length) out.push('Asks for a password.');
    if (all('input').some(i => /card|cvv|cvc|ssn|social|routing|account.?n/i.test([i.name, i.id, i.placeholder, i.autocomplete].join(' ')))) out.push('May ask for a card, bank or Social Security number.');
    const host = u => { try { return new URL(u).host; } catch { return ''; } }, uniq = l => [...new Set(l.filter(Boolean))];
    const forms = uniq(all('form[action]').map(f => host(f.getAttribute('action')))); if (forms.length) out.push('Sends form answers to: ' + forms.join(', '));
    const code = uniq(all('script[src]').map(x => host(x.getAttribute('src')))); if (code.length) out.push('Runs code from: ' + code.join(', '));
    if (all('meta[http-equiv=refresh i]').length || /location\s*(\.href)?\s*=|location\.(replace|assign)/.test(html)) out.push('May send visitors to another page.');
    const local = uniq(all('[src],link[href]').map(x => x.getAttribute('src') || x.getAttribute('href')).filter(u => u && !/^(https?:|data:|blob:|#|\/\/|mailto:|tel:)/i.test(u))); if (local.length) out.push('Uses files that were not uploaded, so parts may look broken: ' + local.slice(0, 5).join(', '));
    if (/localStorage|sessionStorage|document\.cookie/.test(html)) out.push('Tries to save data in the browser, which uploaded pages cannot do here.');
    return out;
  }
  const PLACES = { 'Main menu': () => c.menu.items, 'Top bar': () => c.menu.top, 'Footer, first column': () => c.footer.cols[0]?.links };
  const unlink = path => { let n = 0; [c.menu.items, c.menu.top, ...c.footer.cols.map(k => k.links)].forEach(l => { for (let i = l.length - 1; i >= 0; i--) if (l[i].link === path) { l.splice(i, 1); n++; } }); if (n) touch(); return n; };
  const decide = async (p, method, body) => { const r = await fetch('/api/pages/' + p.id, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) }); if (!r.ok) throw 0; await loadPages(); showPages(); };
  let sender = '';
  function uploadBox() {
    const box = el('div', { className: 'card' }), who = el('input', { value: sender, maxLength: 80, oninput: () => { sender = who.value; } }), pick = el('input', { type: 'file', accept: '.html,.htm,text/html', multiple: true }), rows = el('div'), note = el('textarea', { rows: 2, maxLength: 500 });
    const send = btn('Send for approval', async () => {
      if (!who.value.trim()) { status('Your name is not filled in'); who.focus(); return; }
      const bad = list.find(x => !x.title.value.trim() || !slugOf(x.slug.value)); if (bad) { status('A page name or address is not filled in'); return; }
      const names = list.map(x => slugOf(x.slug.value)); if (new Set(names).size < names.length) { status('Two pages cannot have the same address'); return; }
      send.disabled = true; let done = 0;
      try { for (const x of [...list]) { status(`Sending ${done + 1} of ${names.length}`); const r = await fetch('/api/pages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: x.title.value, slug: slugOf(x.slug.value), from: who.value, note: note.value, html: x.html }) }); if (!r.ok) throw 0; list.shift(); x.row.remove(); done++; }
        await loadPages(); showPages(); status(done === 1 ? 'Page sent. The admin will review it.' : `${done} pages sent. The admin will review them.`); }
      catch { status(`${done ? done + ' sent, but the rest were' : 'That page was'} not sent. Try again.`); send.disabled = false; }
    }, 'solid');
    let list = []; send.disabled = true;
    pick.onchange = async () => {
      list = []; rows.replaceChildren(); const skipped = [];
      for (const f of pick.files) {
        if (!/\.html?$/i.test(f.name) || f.size > 4e6) { skipped.push(f.name); continue; }
        const html = await f.text(), d = new DOMParser().parseFromString(html, 'text/html'), warn = lookOver(html).filter(x => /not uploaded|cannot do here/.test(x));
        const title = el('input', { value: (d.title || f.name.replace(/\.html?$/i, '')).trim().slice(0, 80), maxLength: 80 }), slug = el('input', { value: slugOf(f.name), maxLength: 60 }), at = el('small', { textContent: location.host + '/p/' + slug.value });
        slug.oninput = () => { at.textContent = location.host + '/p/' + slugOf(slug.value); };
        const row = el('div', { className: 'file' }, el('b', { textContent: f.name }), el('label', { textContent: 'Page name' }, title), el('label', { textContent: 'Page address' }, slug, at), ...warn.map(w => el('p', { className: 'flag', textContent: w }))); rows.append(row); list.push({ title, slug, html, row });
      }
      send.disabled = !list.length; status(skipped.length ? `Could not use ${skipped.join(', ')}. Choose .html files under 4 MB.` : '');
    };
    box.append(el('h3', { textContent: 'Send in a page' }), el('label', { textContent: 'Your name' }, who), el('label', { textContent: 'HTML files (choose one or more)' }, pick), rows, el('label', { textContent: 'Note for the admin (optional)' }, note), send);
    return box;
  }
  function showPages() {
    const f = $('#form'); f.className = 'app-list';
    f.replaceChildren(phead('pages', 'Page uploads', PG.admin ? 'People send HTML pages here. Nothing goes on the site until you approve it.' : 'Send in an HTML page. It goes on the site after the admin approves it.'), uploadBox());
    const chip = { Waiting: 'warn', Published: 'ok' };
    [['Waiting for approval', p => p.status === 'Waiting'], ['On the site', p => p.status === 'Published'], ['Past uploads', p => !chip[p.status]]].forEach(([title, want], i) => {
      const l = PG.list.filter(want); if (!l.length && i) return;
      f.append(el('h3', { textContent: title }), ...(l.length ? l.map(p => item(p)) : [el('p', { className: 'empty', textContent: PG.list.length ? 'Nothing is waiting.' : PG.note })]));
    });
    f.append(btn('Refresh', async () => { await loadPages(); showPages(); }));
    function item(p) {
      const src = `/api/pages/${p.id}/html`, path = '/p/' + p.slug, body = el('div', { className: 'body' });
      const act = (label, go, cls) => btn(label, async e => { e.target.disabled = true; try { await go(); } catch { status('That did not go through. Try again.'); e.target.disabled = false; } }, cls);
      const fill = async () => {
        const fr = el('iframe', { className: 'peek', title: 'Preview of ' + p.title }); fr.setAttribute('sandbox', 'allow-scripts'); fr.src = src;
        const facts = el('dl'); [['From', p.from], ['Address', location.host + path], ['Note', p.note], ['Reason', p.reason], ['Size', Math.max(1, Math.round(p.size / 1024)) + ' KB']].forEach(([k, v]) => v && facts.append(el('dt', { textContent: k }), el('dd', { textContent: v })));
        body.append(fr, el('div', { className: 'btns top' }, el('a', { className: 'button', href: p.status === 'Published' ? path : src, target: '_blank', rel: 'noopener', textContent: p.status === 'Published' ? 'Open page' : 'Open full preview' })), facts);
        if (!PG.admin) return;
        const checks = el('div'); body.append(checks);
        fetch(src).then(r => r.text()).then(h => { const w = lookOver(h); checks.append(...(w.length ? [el('b', { textContent: 'Check before you approve' }), ...w.map(x => el('p', { className: 'flag', textContent: x }))] : [])); }).catch(() => checks.append(el('p', { className: 'flag', textContent: 'The page could not be checked.' })));
        if (p.status !== 'Published') {
          const old = PG.list.find(x => x.slug === p.slug && x.status === 'Published'), where = el('select', {}, ...Object.keys(PLACES).map(x => new Option(x)), new Option('No link, just the address')), text = el('input', { value: p.title });
          if (old) { where.value = 'No link, just the address'; body.append(el('p', { className: 'flag', textContent: `Approving this replaces "${old.title}", which is at the same address now.` })); }
          const why = el('input', { maxLength: 500 });
          body.append(el('label', { textContent: 'Add a link to it in' }, where), el('label', { textContent: 'Link text' }, text), el('div', { className: 'btns' }, act('Approve and publish', async () => {
            await decide(p, 'PATCH', { action: 'publish' }); const l = PLACES[where.value]?.();
            if (l && !l.some(x => x.link === path)) { l.push(fresh({ text: text.value.trim() || p.title, link: path, ...(where.value === 'Main menu' && { count: '', gold: '' }) })); touch(); status('Page is live. Click Save to add its link.'); } else status('Page is live and saved');
          }, 'solid')));
          if (p.status === 'Waiting') body.append(el('label', { className: 'gap', textContent: 'Reason, if you turn it down (optional)' }, why), el('div', { className: 'btns' }, act('Turn down', async () => { await decide(p, 'PATCH', { action: 'reject', reason: why.value }); status('Page turned down. It is not on the site.'); })));
        } else body.append(el('div', { className: 'btns' }, act('Take off the site', async () => { await decide(p, 'PATCH', { action: 'unpublish' }); status(unlink(path) ? 'Page taken down. Click Save to remove its link.' : 'Page taken down'); })));
        body.append(el('div', { className: 'btns gap' }, btn('Delete', async () => { if (!confirm(`Permanently delete "${p.title}"?`)) return; try { await decide(p, 'DELETE'); status(p.status === 'Published' && unlink(path) ? 'Page deleted. Click Save to remove its link.' : 'Page deleted'); } catch { status('That page was not deleted. Try again.'); } }, 'danger')));
      };
      return el('details', { className: 'item', ontoggle: e => { if (e.target.open && !body.children.length) fill(); } }, el('summary', {}, el('span', { className: 'n' }, p.title, el('small', { textContent: `${p.from} · ${when(p)}` })), el('span', { className: 'chip ' + (chip[p.status] || 'gray'), textContent: p.status })), body);
    }
  }

  // Applications tab
  const ASK = { store: 'Store', language: 'Filled out in', firstName: 'First name', lastName: 'Last name', cell: 'Cell phone', email: 'Email', sex: 'Sex', birthDate: 'Birth date', street: 'Street address', city: 'City', state: 'State', zip: 'ZIP', employer: 'Employer or income source', employerPhone: 'Employer phone', jobTitle: 'Job title', takeHomePay: 'Take home pay', employmentLength: 'Length of employment', payDay: 'Pay day', coFirstName: 'Co-renter first name', coLastName: 'Co-renter last name' };
  for (let n = 1; n < 7; n++) Object.assign(ASK, { ['ref' + n + 'Name']: `Reference ${n} name`, ['ref' + n + 'Phone']: `Reference ${n} phone`, ['ref' + n + 'Relationship']: `Reference ${n} relationship` });
  Object.assign(ASK, { renterOver18: 'Renter agreed, over 18', coRenterOver18: 'Co-renter agreed, over 18' });
  const INBOX = {
    apps: { title: 'Applications', one: 'application', url: '/api/applications', ask: ASK, who: d => `${d.firstName} ${d.lastName}`, sub: d => d.cell, list: [], note: 'Loading...' },
    svc: { title: 'Service requests', one: 'service request', url: '/api/service', who: d => `${d.name}: ${d.item}`, sub: d => d.phone, list: [], note: 'Loading...', statuses: ['New', 'Scheduled', 'Done'],
      ask: { name: 'Name', phone: 'Phone', email: 'Email', street: 'Street address', city: 'City', zip: 'ZIP', item: 'Item', problem: 'Type of problem', details: 'What is happening', bestTime: 'Best time to call', language: 'Filled out in' } }
  };
  const when = a => new Date(a.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  async function loadBox(b) {
    try { const r = await fetch(b.url); if (r.status === 403) { b.list = []; b.note = `Only the admin login can see ${b.title.toLowerCase()}.`; } else if (!r.ok) throw 0; else { b.list = await r.json(); b.note = `No ${b.title.toLowerCase()} yet.`; } }
    catch { b.note = `${b.title} could not be loaded. Click Refresh to try again.`; }
    nav(); if (cur === 'home') showHome();
  }
  INBOX.plays = { title: 'Game entries', one: 'game entry', many: 'game-entries', url: '/api/game', who: d => d.name, sub: d => `${d.phone} · ${d.prize}`, list: [], note: 'Loading...', statuses: ['Not used', 'Used'],
    ask: { name: 'Name', phone: 'Phone', prize: 'Prize', code: 'Code', played: 'Played', promo: 'Promotion', language: 'Played in' } };
  const loadAll = () => { Object.values(INBOX).forEach(loadBox); loadPages(); };
  const change = async (b, a, method, body) => { const r = await fetch(`${b.url}/${a.id}`, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) }); if (!r.ok) throw 0; };
  async function savePdf(b, items, name, button) {
    button.disabled = true; status('Making the PDF...');
    try {
      const photos = async a => { const out = []; for (let n = 0; n < (a.photos || 0); n++) { const r = await fetch(`${b.url}/${a.id}/${n}`); if (!r.ok) throw 0; const f = new FileReader(), done = new Promise(ok => { f.onload = () => ok(f.result); }); f.readAsDataURL(await r.blob()); out.push(await done); } return out; };
      const file = await makePdf(b.one, items, when, photos); dl(`${name}.pdf`, file, 'application/pdf'); status('PDF downloaded');
    } catch { status('The PDF was not made. Try again.'); }
    button.disabled = false;
  }
  const fileName = (b, a) => [b.one, a.data.name || `${a.data.firstName} ${a.data.lastName}`, new Date(a.at).toLocaleDateString('en-CA')].join(' ').replace(/ł/gi, 'l').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase();
  function showBox(b) {
    const f = $('#form'), Ask = Object.entries(b.ask); f.className = 'app-list';
    f.replaceChildren(phead(Object.keys(INBOX).find(k => INBOX[k] === b), b.title, 'These hold personal information. Only the admin login can see them. Delete the ones you no longer need.'),
      el('div', { className: 'btns' }, btn('Refresh', async () => { await loadBox(b); showBox(b); }), ...(b.list.length ? [btn('Download all as PDF', e => savePdf(b, b.list, b.many || `${b.one.replace(' ', '-')}s`, e.target))] : [])), el('br'));
    if (!b.list.length) f.append(el('p', { className: 'empty', textContent: b.note }));
    b.list.forEach(a => {
      const tag = el('span', { className: 'new', textContent: 'New' }), sub = () => [when(a), b.sub(a.data), b.statuses && a.status !== 'New' && a.status].filter(Boolean).join(' · '), small = el('small', { textContent: sub() }), s = el('summary', {}, el('span', { className: 'n' }, b.who(a.data), small), ...(a.read ? [] : [tag]));
      const list = el('dl'); Ask.forEach(([k, l]) => { if (a.data[k]) list.append(el('dt', { textContent: l }), el('dd', { textContent: a.data[k] })); });
      const pics = el('div', { className: 'shots' }), body = el('div', { className: 'body' }, el('div', { className: 'btns top' }, btn('Download PDF', e => savePdf(b, [a], fileName(b, a), e.target), 'solid')));
      if (b.statuses) { const p = el('select', {}, ...b.statuses.map(x => new Option(x, x, false, x === a.status))); p.onchange = async () => { try { await change(b, a, 'PATCH', { status: p.value }); a.status = p.value; small.textContent = sub(); status('Status saved'); } catch { p.value = a.status; status('The status was not saved. Try again.'); } }; body.append(el('label', { textContent: 'Status' }, p)); }
      body.append(list, pics, el('div', { className: 'btns' }, btn('Delete', async () => { if (!confirm(`Permanently delete the ${b.one} from ${b.who(a.data)}?`)) return; try { await change(b, a, 'DELETE'); b.list = b.list.filter(x => x !== a); b.note = `No ${b.title.toLowerCase()} yet.`; nav(); showBox(b); } catch { status(`That ${b.one} was not deleted. Try again.`); } }, 'danger')));
      f.append(el('details', { className: 'item', ontoggle: async e => { if (!e.target.open) return;
        if (!pics.children.length) for (let n = 0; n < (a.photos || 0); n++) pics.append(el('a', { href: `${b.url}/${a.id}/${n}`, target: '_blank', rel: 'noopener' }, el('img', { src: `${b.url}/${a.id}/${n}`, alt: `Photo ${n + 1}` })));
        if (!a.read) { try { await change(b, a, 'PATCH'); a.read = true; tag.remove(); nav(); } catch { status('Could not mark that as read.'); } } } }, s, body));
    });
  }

  function open(id) {
    const was = cur; cur = id; const f = $('#form'); f.replaceChildren(); f.scrollTop = 0; f.className = ''; nav();
    if ((was === 'spanish') !== (id === 'spanish')) refresh();
    document.body.classList.remove('menu'); $('#menu').ariaExpanded = 'false';
    if (id === 'home') { showHome(); return; }
    if (id === 'spanish') { showSpanish(); return; }
    if (id === 'pages') { showPages(); loadPages().then(() => cur === 'pages' && !$('#form details[open]') && !$('#form .file') && showPages()); return; }
    if (INBOX[id]) { const b = INBOX[id]; showBox(b); loadBox(b).then(() => cur === id && !$('#form details[open]') && showBox(b)); return; }
    if (id === 'layout') {
      f.append(phead('layout', 'Section order', 'Move sections up or down. Switch one off to take it off the page. Use Dates to make one come on and go off by itself.'));
      const pd = el('input', { type: 'date', value: previewDay, oninput: () => { previewDay = pd.value; refresh(); } }); f.append(el('label', { textContent: 'See the preview as of this day' }, pd));
      c.order.forEach((s, i) => { const k = el('input', { type: 'checkbox', className: 'sw', checked: s.on, onchange: () => { s.on = k.checked; touch(); nav(); } });
        const n = PANELS[s.id][0]; const up = btn('↑', () => move(c.order, i, -1, () => open('layout'))), dn = btn('↓', () => move(c.order, i, 1, () => open('layout')));
        up.ariaLabel = 'Move ' + n + ' up'; dn.ariaLabel = 'Move ' + n + ' down'; up.disabled = !i; dn.disabled = i === c.order.length - 1;
        f.append(el('div', { className: 'sect' }, el('label', {}, k, n), up, dn, el('details', { className: 'when', open: !!(s.start || s.end) }, el('summary', { textContent: 'Dates' }), ...DATES.map(g => field(s, g))))); });
      f.append(el('h3', { textContent: 'Start over' }), btn('Put everything back to the start', () => { if (confirm('Replace all of your edits with the starting page? Nothing is final until you click Save.')) { c = copy(start); touch(); open('layout'); } }, 'danger'));
    } else if (id === 'notes') {
      f.append(phead('notes', 'Notes for developers', 'These go in the change list. They do not show on the page.'), field(c, A('notes', 'Notes')));
      f.querySelector('textarea').rows = 14;
    } else { const [t, fs, help] = PANELS[id]; f.append(phead(id, t, help)); f.append(...fs.map(g => field(c[id], g)));
      if (id === 'game') {
        const note = el('p', { className: 'flag' }), sum = () => {
          const l = c.game.prizes.filter(p => p.title), odd = l.filter(p => Number(p.odds) >= 1), blank = l.length - odd.length, used = odd.reduce((n, p) => n + 1 / p.odds, 0), pct = n => +(n * 100).toFixed(2) + '%';
          note.textContent = !l.length ? 'Add at least one prize.' : used > 1 ? 'These chances add up to more than 100%. Raise some of the numbers.' : blank > 1 ? 'Only one prize can be blank. Give the others a number.' : 'Chances: ' + l.map(p => `${p.title}: ${Number(p.odds) >= 1 && (blank || p !== l[l.length - 1]) ? pct(1 / p.odds) : pct(1 - used + (blank ? 0 : 1 / p.odds))}`).join(' · ') + (c.game.showOdds === 'yes' ? ' · Players can see these.' : ' · Players cannot see these.') + (c.game.again !== 'Once per promotion' && /once per promotion/.test(c.game.rules) ? ' The rules still say once per promotion. Update them.' : '');
        };
        const list = [...c.game.promos].sort((a, b) => (a.start || '').localeCompare(b.start || '')), now = list.filter(p => (p.start || '') <= siteToday()).pop() || list[0], next = list.find(p => p.start > siteToday());
        if (now && c.game.again === 'Once per promotion') f.querySelector('.phead').after(el('p', { className: 'flag', textContent: `Current promotion: ${now.name}. ` + (next ? `${next.name} starts ${niceDay(next.start)}, and everyone can play again that day.` : 'Add the next one under Promotions so past players can play again.') }));
        sum(); f.querySelector('.phead').after(note); f.addEventListener('input', () => cur === 'game' && sum()); f.addEventListener('click', () => cur === 'game' && setTimeout(sum));
      }
      if (id === 'deal') {
        const row = el('div', { className: 'btns top' }, btn('One sold', () => { const n = parseInt(c.deal.left, 10); if (!(n > 0)) { status('The quantity is already 0'); return; } c.deal.left = String(n - 1); touch(); open('deal'); status(`${n - 1} left. Click Save to update the page.`); }, 'solid'));
        f.querySelector('.phead').after(row);
      }
      if (id === 'promo' || id === 'deal') { // copy a product that is already on the page
        const from = [...c.available.items, ...c.deals.items1, ...c.deals.items2].filter((x, i, l) => l.findIndex(y => y.stock === x.stock) === i), pick = el('select', {}, new Option('Choose a product', ''), ...from.map((x, i) => new Option(`${x.name} ($${x.price})`, i)));
        pick.onchange = () => { const x = from[pick.value]; if (!x) return; if (id === 'deal') { Object.assign(c.deal, { img: x.img, name: x.name, text: x.brand, price: x.price, was: '', terms: `${x.payments} weeks · cash $${x.cash}` }); touch(); open('deal'); status('Deal updated. Click Save to keep it.'); return; } c.promo.items.push(fresh({ show: 'yes', img: x.img, name: x.name, text: x.brand, price: x.price, terms: `${x.payments} weeks · cash $${x.cash}`, cta: 'Get it now', link: x.link })); touch(); open('promo'); status('Added to promo products. Click Save to keep it.'); };
        f.append(el('h3', { textContent: id === 'deal' ? 'Use a product from this page' : 'Promote a product from this page' }), el('label', { textContent: 'Product' }, pick));
      } if (ready) send({ goto: id }); }
  }
  function nav() {
    const names = { home: 'Overview', layout: 'Section order', spanish: 'Spanish', notes: 'Notes for developers', pages: 'Page uploads' }, need = missing().length, box = $('#nav'), at = box.scrollTop;
    box.replaceChildren(...GROUPS.flatMap(([g, ids]) => [...(g ? [el('h2', { textContent: g })] : []), ...ids.map(id => {
      const b = INBOX[id], n = b ? b.list.filter(a => !a.read).length : 0, off = c.order.some(s => s.id === id && !s.on);
      const x = el('button', { type: 'button', onclick: () => open(id), className: (b ? 'apps' : '') + (id === cur ? ' on' : '') + (off ? ' off' : '') }); if (id === cur) x.setAttribute('aria-current', 'page');
      x.innerHTML = icon(id); x.append(el('span', { className: 'n', textContent: b ? b.title : names[id] || PANELS[id][0] }));
      const w = id === 'pages' ? waiting().length : 0, tag = w ? w + ' waiting' : n ? n + ' new' : off ? 'Off' : id === 'spanish' && need ? need + ' missing' : ''; if (tag) x.append(el('small', { textContent: tag, className: n || w || need && id === 'spanish' ? 'hot' : '' }));
      return x; })]));
    box.scrollTop = at;
  }

  // Preview size
  let size = 'desk';
  function fit() {
    const st = $('#stage'), p = $('#preview'), w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
    const phone = size === 'phone', pw = phone ? 406 : Math.max(1240, w), k = phone ? Math.min(1, h / 700, w / pw) : w / pw, ph = phone ? Math.min(860, h / k) : h / k;
    Object.assign(p.style, { width: pw + 'px', height: ph + 'px', transform: `scale(${k})`, left: phone ? Math.max(0, (w - pw * k) / 2) + 'px' : '0' });
  }
  new ResizeObserver(fit).observe($('#stage'));
  document.querySelectorAll('[data-size]').forEach(b => { b.onclick = () => { size = b.dataset.size; $('#view').classList.toggle('phone', size === 'phone'); document.querySelectorAll('[data-size]').forEach(x => x.setAttribute('aria-pressed', x === b)); fit(); }; });
  $('#menu').onclick = () => { $('#menu').ariaExpanded = String(document.body.classList.toggle('menu')); };
  addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('menu'); $('#menu').ariaExpanded = 'false'; } });
  $('#main').addEventListener('click', e => { if (!e.target.closest('#menu')) { document.body.classList.remove('menu'); $('#menu').ariaExpanded = 'false'; } });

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
  const said = (g, v) => /^\/api\/(image|video|game-file)/.test(v) ? 'file included in the export' : /^\/(videos|photos)\//.test(v) ? 'example, to be replaced' : v;
  const told = (x, fs) => fs.map(g => g.t === 'list' ? `\n   ${g.l}` + (x[g.k] || []).filter(y => y.show !== 'no' && y.ok !== 'no').map(y => `\n    - ${nameOf(y)}` + g.f.filter(h => y[h.k] && y[h.k] !== nameOf(y)).map(h => `\n         ${h.l}: ${said(h, y[h.k])}`).join('')).join('') : x[g.k] ? `\n   ${g.l}: ${said(g, x[g.k])}` : '').join('');
  function changeText() {
    const out = ['New page: Online Application Form\n   Same questions as https://www.texascitypremier.com/application. Connect its Submit button to your own system.'];
    out.push('New page: Service Request form\n   Opens from the service box. Up to 3 photos. Connect its Send button to your own system.', 'New: Game sign-up and prizes\n   Players enter a name and phone number. Your server should save the entry with the time, pick the prize using the chances listed, and return the prize and a code.', 'New: Compare checkbox on product cards\n   Shoppers pick up to 3 products and see condition, weekly price, number of payments, total of payments and cash price side by side.');
    PG.list.filter(p => p.status === 'Published').forEach(p => out.push(`New page: ${p.title}\n   File in the export: ${p.slug}.html`));
    const need = missing(); out.push('New: Spanish version of the page and the application form\n   Visitors choose English or Español in the top bar. Both languages are in the export.' + (need.length ? `\n   Still in English: ${need.join(' / ')}` : ''));
    Object.entries(PANELS).forEach(([id, [t, fs]]) => { if (!original[id]) { if (c.order.find(s => s.id === id)?.on !== false) out.push(`New section: ${t}` + told(c[id], fs)); return; } diff(original[id], c[id], fs, t, out); });
    original.order.forEach(o => { if (o.on && !c.order.find(s => s.id === o.id).on) out.push(`${PANELS[o.id][0]}\n   Take this section off the page`); });
    c.order.filter(o => o.on && (o.start || o.end)).forEach(o => out.push(`${PANELS[o.id][0]}\n   Show only${o.start ? ' from ' + o.start : ''}${o.end ? ' through ' + o.end : ''}`));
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
      const KINDS = [['page', 'store page', () => ''], ['application', 'application', () => renderApplication(false)], ['service', 'service request', () => renderService(false)]], LANGS = ['en', 'es'];
      const sheets = LANGS.flatMap(l => KINDS.map(([k, t, f]) => ({ l, k, t, f, name: `texas-city-${k}${l === 'es' ? '-spanish' : ''}.html` }))), named = (k, l) => sheets.find(x => x.k === k && x.l === l).name;
      const both = x => { setLanguage(x.l, { ...spanish, ...c.es }); const h = renderPage(c, x.f()); setLanguage('en'); return h; };
      const CUT = '<!--NEXT FILE-->'; // all pages are prepared together so they share pictures and videos
      let html = sheets.map(both).join(CUT);
      for (const p of new Set(html.match(/\/api\/image\/[\w-]+|\/photos\/[\w.-]+/g) || [])) { // put uploaded pictures inside the file
        const b = await (await get(p)).blob(); const d = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); html = html.replaceAll(p, d); }
      const vids = [...new Set(html.match(/src="\/(?:api\/video|videos)\/[\w.-]+/g) || [])].map(x => x.slice(5)), files = [];
      for (const [i, p] of vids.entries()) { status(`Collecting videos: ${i + 1} of ${vids.length}`);
        const b = await wholeVideo(p), n = `texas-city-video-${i + 1}.${/webm/.test(b.type) ? 'webm' : /quicktime/.test(b.type) ? 'mov' : 'mp4'}`; html = html.replaceAll(p, n); files.push([n, b]); }
      const pages = html.split(CUT);
      const wrap = (html, t, l) => `<!DOCTYPE html>\n<html lang="${l}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="robots" content="noindex">\n<title>DRAFT: Texas City, TX ${t}</title>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;600;700;800&family=Kaushan+Script&display=swap">\n<style>\n${css}</style>\n</head>\n<body>\n${html}\n<script>\n${js}<\/script>\n</body>\n</html>\n`;
      const links = (h, x) => h.replaceAll('href="/application/"', `href="${named('application', x.l)}"`).replaceAll('href="/service/"', `href="${named('service', x.l)}"`).replace(/href="\/p\/([a-z0-9-]+)"/g, 'href="$1.html"').replace(/data-own="\/api\/game-file\/[\w-]+"/g, 'data-own="texas-city-game.html"').replaceAll('href="?lang=es"', `href="${named(x.k, 'es')}"`).replaceAll('href="?lang=en"', `href="${named(x.k, 'en')}"`);
      files.unshift(...pages.map((h, i) => [sheets[i].name, wrap(links(h, sheets[i]), sheets[i].t, sheets[i].l)]), ['texas-city-change-list.txt', changeText()]);
      await loadPages();
      for (const p of PG.list.filter(p => p.status === 'Published')) files.push([p.slug + '.html', await (await get(`/api/pages/${p.id}/html`)).text()]);
      if (c.game.own) files.push(['texas-city-game.html', await (await get(c.game.own)).text()]);
      for (const [n, d] of files) { dl(n, d, 'application/octet-stream'); await new Promise(r => setTimeout(r, 500)); }
      status(files.length + ' files downloaded. Keep them together in one folder.');
    } catch { status('The export did not finish. Try again.'); }
  };
  status(rev ? '' : 'No saved edits yet'); open('home'); loadAll(); setInterval(loadAll, 120000);
})();
