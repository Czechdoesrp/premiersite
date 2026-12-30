// Turns the saved content into the page. Used by the page itself, the admin preview and the developer export.
(function () {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Spanish. Text without a Spanish version stays in English. "seen" collects every phrase for the admin panel.
  let lang = 'en', dict = {}, seen = null, group = '';
  const MES = { Jan: 'ene', Feb: 'feb', Mar: 'mar', Apr: 'abr', May: 'may', Jun: 'jun', Jul: 'jul', Aug: 'ago', Sep: 'sep', Oct: 'oct', Nov: 'nov', Dec: 'dic' };
  const AUTO = [ // phrases with numbers that translate themselves
    [/^([\d,]+) items?$/, '$1 artículos'], [/^(\d+) weeks · cash \$([\d,.]+)$/, '$1 semanas · $$$2 al contado'], [/^(\d+) weeks$/, '$1 semanas'],
    [/^([\d,]+) Google reviews$/, '$1 reseñas de Google'], [/^from ([\d,]+) Google reviews$/, 'de $1 reseñas de Google'],
    [/^1 in ([\d,.]+)$/, '1 de cada $1'], [/^Only 1 left$/, 'Solo queda 1'], [/^Only (\d+) left$/, 'Solo quedan $1'],
    [/^Open now · closes (.+)$/, 'Abierto ahora · cierra a las $1'],
    [/^Google rating as of (\w{3}) (\d+), (\d{4})$/, (m, a, b, y) => `Calificación de Google al ${b} de ${MES[a] || a} de ${y}`]];
  window.tr = s => {
    const k = String(s ?? '').trim(); if (!k || !/[a-z]/i.test(k)) return s;
    const auto = AUTO.find(([x]) => x.test(k));
    if (seen && !auto && ![...seen.values()].some(g => g.has(k))) { if (!seen.has(group)) seen.set(group, new Set()); seen.get(group).add(k); }
    return lang !== 'es' ? s : dict[k] || (auto ? k.replace(auto[0], auto[1]) : s);
  };
  const APPLY_TEXT = ['Sending...', 'Application sent', 'The Texas City store has your application and will contact you. Sending it is not an approval.', 'Questions? Call', 'Back to the store page', 'Your application was not sent. Nothing you typed was lost. Please try again, or call 409-908-9600.'];
  const SERVICE_TEXT = ['Request sent', 'The Texas City store has your service request and will call you.', 'Your request was not sent. Nothing you typed was lost. Please try again, or call 409-908-9600.', 'One of those photos could not be read. Try a JPG or PNG, or send the request without it.', 'Please choose up to 3 photos.'];
  window.setLanguage = (l, d) => { lang = l; dict = d || {}; };
  window.collectText = c => { seen = new Map(); group = 'menu'; renderPage(c); tr('Giveaway'); tr('Event'); group = 'application'; renderApplication(true); APPLY_TEXT.forEach(tr); group = 'request'; renderService(true); SERVICE_TEXT.forEach(tr); const out = seen; seen = null; return out; };
  const t = s => e(tr(s));
  // Scheduling: things show only between their first and last day, by Texas City time.
  const realToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
  let day = null;
  window.setToday = d => { day = d || null; };
  window.siteToday = () => day || realToday();
  const inDates = (x, end = x.end) => seen || ((!x.start || x.start <= siteToday()) && (!end || siteToday() <= end));
  const live = l => (l || []).filter(x => x.show !== 'no' && x.ok !== 'no' && inDates(x));
  // Turns a Texas City date and time into an exact moment, whatever time zone the visitor is in.
  const moment = (d, h) => { const guess = Date.parse(`${d}T${h || '23:59'}:00Z`); if (isNaN(guess)) return 0;
    const shift = at => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(at)).map(x => [x.type, x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at; };
    return guess - shift(guess - shift(guess)); };
  const siteNow = () => day ? moment(day, '12:00') : Date.now();
  const longDay = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }); } catch { return d; } };
  const u = s => { s = String(s ?? '').trim(); return /^(https?:|tel:|mailto:|\/|#)/i.test(s) ? e(s) : '#'; };
  const im = s => { s = String(s ?? '').trim(); return /^(https?:|\/|data:image\/)/i.test(s) ? e(s) : ''; };
  const vid = (s, title) => { // YouTube link, video link or uploaded video
    s = String(s ?? '').trim();
    const y = s.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (y) return `<iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="${e(title)}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    return /^(https:|\/)/i.test(s) ? `<video controls playsinline preload="metadata" src="${e(s)}" aria-label="${e(title)}"></video>` : '<div class="novid">' + t('Video coming soon') + '</div>';
  };
  const each = (l, f) => (l || []).map(f).join('');
  const heart = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.2-8.5 11.2-8.5 11.2z"/></svg>';
  const card = p => `
<article class="card" data-item="${e(JSON.stringify({ name: p.name, brand: p.brand, price: p.price, payments: p.payments, cash: p.cash, stock: p.stock, cond: tr(p.cond) }))}">
  <button type="button" class="fav" aria-label="${t('Add to favorites')}">${heart}</button>
  <a class="ph" href="${u(p.link)}"><img src="${im(p.img)}" alt="${e(p.name)}" loading="lazy"></a>
  <div class="tags">${p.badge ? `<span class="badge">${t(p.badge)}</span>` : ''}${p.cond ? `<span class="badge ${/^new$/i.test(p.cond) ? 'new' : 'used'}">${t(p.cond)}</span>` : ''}</div>
  <div class="brand">${e(p.brand)}</div>
  <a class="name" href="${u(p.link)}">${e(p.name)}</a>
  <div><span class="price">$${e(p.price)}</span> <span class="per">${t('/ week*')}</span></div>
  <div class="meta">${e(p.payments)} ${t('payments')} · ${t('cash')} $${e(p.cash)}</div>
  <div class="stock">${t('In stock today')}</div>
  <div class="meta no">${t('Stock #')} ${e(p.stock)}</div>
  <button type="button" class="btn primary sm">${t('Add to cart')}</button>
  <label class="cmp"><input type="checkbox"> ${t('Compare')}</label>
</article>`;
  const head = (title, m, l, h = 'h2') => `<div class="row between"><${h}>${t(title)}</${h}><a class="b small" href="${u(l)}">${t(m)}</a></div>`;
  const TREE = '<svg class="hide" viewBox="0 0 100 130" aria-hidden="true"><path d="M44 108h12v18H44z" fill="#7A4A21"/><path d="M50 4 78 44H64l22 32H70l24 34H6l24-34H14l22-32H22z" fill="#1F7A4D"/><path d="M50 4 60 19H40z" fill="#fff"/><g fill="#FFCB6B"><circle cx="42" cy="50" r="4"/><circle cx="61" cy="70" r="4"/><circle cx="36" cy="92" r="4"/><circle cx="70" cy="98" r="4"/></g></svg>';
  const SNOWMAN = '<svg class="find" viewBox="0 0 100 130" aria-hidden="true"><circle cx="50" cy="94" r="32" fill="#fff" stroke="#B9C3D1" stroke-width="2"/><circle cx="50" cy="46" r="22" fill="#fff" stroke="#B9C3D1" stroke-width="2"/><path d="M30 24h40v6H30zM37 4h26v20H37z" fill="#17324D"/><circle cx="43" cy="42" r="3"/><circle cx="58" cy="42" r="3"/><path d="M50 47l18 5-18 4z" fill="#F08A24"/><path d="M31 63h38v8H31z" fill="#B42318"/><path d="M60 69h9v18h-9z" fill="#B42318"/><circle cx="50" cy="88" r="3"/><circle cx="50" cy="102" r="3"/></svg>';
  const BOX = '<svg class="hide" viewBox="0 0 100 130" aria-hidden="true"><path d="M14 58h72v64H14z" fill="#275674"/><path d="M8 42h84v20H8z" fill="#1B3C6D"/><path d="M43 42h14v80H43z" fill="#FFCB6B"/><path d="M50 42C30 40 20 14 34 12c10-1 16 16 16 30 0-14 6-31 16-30 14 2 4 28-16 30z" fill="none" stroke="#FFCB6B" stroke-width="7"/></svg>';
  const STAR = '<svg class="find" viewBox="0 0 100 130" aria-hidden="true"><path d="M50 18l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 50l31-4z" fill="#FFCB6B" stroke="#B9741A" stroke-width="3" stroke-linejoin="round"/></svg>';
  const S = {
    store: ['store-strip', s => `
<div>
  <div class="store-brand">${e(s.brand)}</div>
  <h1>${t(s.title)} <span>${e(s.city)}</span></h1>
  <p class="store-intro">${t(s.intro)}</p>
  <div class="addr"><span>${e(s.address)} · ${e(s.phone)}</span>${s.hours ? ` <span class="badge open">${t(s.hours)}</span>` : ''}</div>
  <a class="chip" href="#reviews"><span class="stars">★</span><b>${e(s.rating)}</b><span>· ${t(s.ratingText)}</span></a>
</div>
<div class="row" style="gap:8px">${s.apply ? `<a class="btn primary sm" href="${u(s.applyLink)}">${t(s.apply)}</a>` : ''}<a class="btn sm" href="https://www.premierrents.com/stores">${t('Hours, map & contact')}</a><a class="btn ghost sm" href="tel:${e(String(s.phone).replace(/[^\d+]/g, ''))}">${t('Call')}</a><a class="btn ghost sm" href="https://www.premierrents.com/locations">${t('Change store')}</a></div>`],
    banners: ['stack g16', s => `
${live(s.items).length ? `<div class="hero">${each(live(s.items), (b, i) => `
  <a class="slide${i ? '' : ' on'}" href="${u(b.link)}"><img src="${im(b.img)}" alt="${t(b.alt)}"></a>`)}
  <div class="ctl" data-w-of="${t('of')}" data-w-pause="${t('Pause')}" data-w-play="${t('Play')}"><button type="button" data-prev aria-label="${t('Previous banner')}">‹</button><span class="count">1 ${t('of')} ${live(s.items).length}</span><button type="button" data-next aria-label="${t('Next banner')}">›</button><button type="button" data-pause>${t('Pause')}</button></div>
</div>` : ''}
<div class="grid g2 promos">${each(live(s.promos), (p, i) => `
  <a class="promo${i ? '' : ' warm'}" href="${u(p.link)}"><span class="eye">${t(p.eye)}</span><span class="t">${t(p.title)}</span><span class="small muted">${t(p.text)}</span><span class="small go">${t(p.cta)}</span></a>`)}
</div>`],
    promo: ['promoted', s => { const l = live(s.items); return l.length ? `<h2>${t(s.title)}</h2><div class="pgrid">${each(l, p => `
<article class="pcard"><div class="pinfo"><h3>${e(p.name)}</h3><p>${t(p.text)}</p>${p.terms ? `<p class="tiny muted">${t(p.terms)}</p>` : ''}<a class="btn primary sm" href="${u(p.link)}">${t(p.cta || 'Get it now')}</a></div><img src="${im(p.img)}" alt="${e(p.name)}" loading="lazy">${p.price ? `<div class="pprice"><b><sup>$</sup>${e(p.price)}</b><span>${t('/ week*')}</span></div>` : ''}</article>`)}</div>` : ''; }],
    whatsnew: ['whatsnew', s => `<h2 class="shout"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26h10L44 10v44L18 38H8z" fill="#FFCB6B"/><path d="M14 38h10l5 16h-9z" fill="#DCE4EF"/><path d="M50 22c5 5 5 15 0 20M55 15c9 9 9 25 0 34" fill="none" stroke="#FFCB6B" stroke-width="4" stroke-linecap="round"/></svg><span><span class="script">${t(s.script)}</span> <span class="caps">${t(s.title)}</span></span></h2>
<div class="vrow"><button type="button" class="vbtn" data-v="-1" aria-label="${t('Previous videos')}">‹</button><div class="vids">${each(live(s.items), v => `
  <figure>${vid(v.video, tr(v.title))}<figcaption>${t(v.title)}</figcaption></figure>`)}
</div><button type="button" class="vbtn" data-v="1" aria-label="${t('More videos')}">›</button></div>`],
    perks: ['perks', s => `<div class="pv">${vid(s.video, tr(s.title))}</div><div class="pt"><h2>${t(s.title)} <span class="script">${t(s.script)}</span></h2>${s.cta ? `<a class="btn gold" href="${u(s.link)}">${t(s.cta)}</a>` : ''}</div>`],
    deal: ['deal', s => {
      const timed = /count/i.test(s.mode), counted = /quantity/i.test(s.mode), end = timed && s.endDay ? moment(s.endDay, s.endTime) : 0, left = parseInt(s.left, 10), total = parseInt(s.total, 10);
      const over = end && siteNow() >= end, sold = counted && left <= 0, hide = /hide/i.test(s.after);
      if (seen) ['Ends in', 'days', 'hours', 'min', 'sec', 'Sold out', 'This deal has ended', 'Regular price'].forEach(tr);
      if (!seen && hide && (over || sold)) return '';
      return `<div class="dpic"><img src="${im(s.img)}" alt="${t(s.name)}"></div>
<div class="dinfo"><p class="dtag">${t(s.title)}</p><h2>${t(s.name)}</h2><p>${t(s.text)}</p>
<p class="dprice"><b>$${e(s.price)}</b> ${t('/ week*')}${s.was ? ` <span>${t('Regular price')} <s>$${e(s.was)}</s></span>` : ''}</p>${s.terms ? `<p class="small">${t(s.terms)}</p>` : ''}
${end && !over && !sold ? `<div class="clock" role="timer" data-end="${end}" data-hide="${hide ? 1 : ''}"><span>${t('Ends in')}</span>${['days', 'hours', 'min', 'sec'].map(k => `<div><b data-u="${k}">0</b>${t(k)}</div>`).join('')}</div>` : ''}
${counted && left > 0 && !over ? `<div class="left"><b>${t(`Only ${left} left`)}</b>${total >= left ? `<div class="bar"><i style="width:${Math.round(left / total * 100)}%"></i></div>` : ''}</div>` : ''}
<p class="dover"${over || sold ? '' : ' hidden'}>${t(sold ? 'Sold out' : 'This deal has ended')}</p>
${s.cta ? `<a class="btn gold dgo" href="${u(s.link)}"${over || sold ? ' hidden' : ''}>${t(s.cta)}</a>` : ''}</div>`; }],
    heroes: ['heroes', s => `<div><h2>${t(s.title)}</h2><p>${t(s.text)}</p>${s.cta ? `<a class="btn gold" href="${u(s.link)}">${t(s.cta)}</a>` : ''}</div>
<div class="hcard">${each(s.items, x => `<h3>${t(x.title)}</h3><p>${t(x.text)}</p>`)}<p class="tiny">${t(s.note)}</p></div>`],
    game: ['game', s => {
      const box = /gift/i.test(s.theme), hide = s.hidePic ? `<img class="hide" src="${im(s.hidePic)}" alt="">` : box ? BOX : TREE, find = s.findPic ? `<img class="find" src="${im(s.findPic)}" alt="">` : box ? STAR : SNOWMAN, own = /^\/api\/game-file\/[\w-]+$/.test(s.own || '') ? s.own : '';
      const prizes = (s.prizes || []).filter(p => p.title), words = { name: 'Please enter your full name.', phone: 'Please enter a 10-digit phone number.', played: 'This phone number has already played this promotion.', closed: 'This game has ended.', fail: 'That did not go through. Please try again.', wait: 'One moment...', start: 'Start the game', no: 'Not here. Try another one!' };
      const promo = (s.promos || []).reduce((best, p) => (p.start || '') <= siteToday() && (!best || (p.start || '') >= (best.start || '')) ? p : best, null) || s.promos?.[0];
      return `<h2>${t(s.title)}</h2><p>${t(s.text)}</p>
<p class="glast" data-promo="${e(promo?._id)}" hidden>${t('Your prize from last time:')} <b></b></p>
<form class="gform" data-l="${e(JSON.stringify(Object.fromEntries(Object.entries(words).map(([k, v]) => [k, tr(v)]))))}" data-lang="${lang === 'es' ? 'Spanish' : 'English'}" novalidate><label>${t('Full name')} <i>*</i><input name="name" autocomplete="name" maxlength="80" required></label><label>${t('Phone number')} <i>*</i><input name="phone" type="tel" autocomplete="tel" maxlength="20" required></label><button type="submit" class="btn primary">${t('Start the game')}</button><p class="gerr" role="alert"></p>
<p class="tiny">${t('By playing, you confirm that you are 18 or older and agree to the rules. The store will use your name and number to contact you about your prize.')}</p></form>
<div class="gplay" data-own="${e(own)}" hidden>${own ? `<div class="gframe"></div><button type="button" class="btn sm" data-show>${t('Finished? Show my prize')}</button>` : `<div class="spots">${each([1, 2, 3, 4, 5], n => `<button type="button" class="spot" aria-label="${t(s.hidePic ? 'Hiding place' : box ? 'Gift box' : 'Tree')} ${n}">${hide}${find}</button>`)}</div><p class="gmsg" role="status"></p>`}</div>
<div class="offer" hidden><h3 tabindex="-1">${t('You won!')}</h3><b data-prize></b><p>${t('Your code:')} <strong data-code></strong></p><p class="tiny">${t(s.fine)}</p><div class="row">${s.cta ? `<a class="btn primary sm" href="${u(s.link)}">${t(s.cta)}</a>` : ''}<button type="button" class="btn sm" data-again>${t('Someone else wants to play')}</button></div></div>
<details class="grules"><summary>${t('Prizes and rules')}</summary><ul>${each(prizes, p => `<li><b>${t(p.title)}</b>${s.showOdds === 'yes' ? ': ' + t(Number(p.odds) >= 1 ? `1 in ${p.odds}` : 'everyone else') : ''}</li>`)}</ul>${each(t(s.rules).split('\n').filter(x => x.trim()), x => `<p>${x.replace(/^([^:.]{3,40}:)/, '<b>$1</b>')}</p>`)}</details>`; }],
    events: ['stack g16', s => { const l = (s.items || []).filter(x => inDates(x, x.end || x.date)); return l.length ? `<h2>${t(s.title)}</h2><div class="events">${each(l, x => `
<article class="event">${x.img ? `<img src="${im(x.img)}" alt="" loading="lazy">` : ''}<div><span class="badge ${x.type === 'Giveaway' ? 'give' : ''}">${t(x.type)}</span><h3>${t(x.title)}</h3>${x.date || x.time ? `<p class="b">${[x.date && e(longDay(x.date)), x.time && t(x.time)].filter(Boolean).join(' · ')}</p>` : ''}${x.place ? `<p class="muted">${e(x.place)}</p>` : ''}<p>${t(x.text)}</p>${x.rules ? `<details><summary>${t('Rules')}</summary><p>${t(x.rules)}</p></details>` : ''}${x.cta ? `<a class="btn primary sm" href="${u(x.link)}">${t(x.cta)}</a>` : ''}</div></article>`)}</div>` : ''; }],
    photos: ['stack g16', s => { const l = live(s.items); return l.length ? `<h2>${t(s.title)}</h2>${s.text ? `<p>${t(s.text)}</p>` : ''}<div class="gallery">${each(l, x => `<figure><img src="${im(x.img)}" alt="${t(x.title || 'Delivery photo')}" loading="lazy">${x.title ? `<figcaption>${t(x.title)}</figcaption>` : ''}</figure>`)}</div>` : ''; }],
    team: ['stack g16', s => (s.items || []).length ? `<h2>${t(s.title)}</h2>${s.text ? `<p>${t(s.text)}</p>` : ''}<div class="team">${each(s.items, x => `<div class="member"><img src="${im(x.img)}" alt="" loading="lazy"><h3>${e(x.name)}</h3><p class="b small">${t(x.role)}</p><p class="small">${t(x.text)}</p></div>`)}</div>` : ''],
    service: ['service', s => `<div><h2>${t(s.title)}</h2><p>${t(s.text)}</p></div><a class="btn primary" href="/service/">${t(s.cta)}</a>`],
    categories: ['stack g16', s => `${head(s.title, s.more, s.link)}
<div class="grid g8">${each(s.items, x => `
  <a class="tile" href="${u(x.link)}"><span class="ph"><img src="${im(x.img)}" alt=""></span><span><span class="name">${t(x.name)}</span><br><span class="count">${t(x.count)}</span></span></a>`)}
</div>`],
    available: ['stack g16', s => `${head(s.title, s.more, s.link)}<div class="grid g5">${each(s.items, card)}</div>`],
    deals: ['grid g2 split', s => [1, 2].map(n => `<div class="stack">${head(s['title' + n], s['more' + n], s['link' + n], 'h3')}<div class="grid g3" style="gap:12px">${each(s['items' + n], card)}</div></div>`).join('')],
    how: ['how', s => `<div class="row between"><h2>${t(s.title)}</h2><a class="btn primary" href="${u(s.link)}">${t(s.cta)}</a></div>
<div class="grid g3" style="gap:28px">${each(s.items, (x, i) => `<div class="step"><div class="avatar">${i + 1}</div><b>${t(x.title)}</b><p>${t(x.text)}</p></div>`)}</div>`],
    reviews: ['stack', s => `<h2 id="reviews">${t(s.title)}</h2>
<div class="rating"><span class="num">${e(s.rating)}</span><span class="stars">★★★★★</span><div class="txt"><b>${t(s.from)}</b><span class="small muted">${t(s.asof)}</span></div><div class="row" style="gap:8px"><a class="btn primary sm" href="${u(s.link)}">${t('Read all reviews on Google')}</a><a class="btn sm" href="${u(s.link)}">${t('Write a Google review')}</a></div></div>
<div class="reviews">${each(s.items, r => `<div class="review"><div class="hd"><span class="stars">★★★★★</span><span><b>${e(r.name)}</b><span class="muted"> · ${e(r.date)}</span></span></div>${r.text ? `<p>${e(r.text)}</p>` : ''}</div>`)}</div>
<p class="tiny muted">${t(s.note)}</p>`],
    faq: ['stack', s => `<h2>${t(s.title)}</h2><div class="faq">${each(s.items, (x, i) => `<details${i ? '' : ' open'}><summary>${t(x.q)}</summary><p>${t(x.a)}</p></details>`)}</div>`],
    delivery: ['stack', s => `<h2>${t(s.title)}</h2><p style="color:var(--body)">${t(s.text)}</p>
<form class="zip"><label for="zip">${t(s.label)}</label><input id="zip" inputmode="numeric" maxlength="10" placeholder="77591"><button type="submit" class="btn primary sm">${t(s.button)}</button></form>`],
    brands: ['stack', s => `<h2>${t(s.title)}</h2><div class="brands">${each(s.items, b => `<a class="brandtile" href="${u(b.link)}"><b>${e(b.name)}</b><span>${t(b.count)}</span></a>`)}</div>`],
    about: ['about', s => `<div class="stack" style="gap:10px"><h2>${t(s.title)}</h2><p>${t(s.p1)}</p><p>${t(s.p2)}</p></div>${s.img ? `<img src="${im(s.img)}" alt="${t(s.title)}">` : ''}`],
    legal: ['legal', s => `<p>${t(s.text)}</p>`]
  };
  // Adds sections built after December 28 to content that was saved before they existed.
  window.upgrade = (c, extra) => {
    for (const [k, v] of Object.entries(extra)) if (k !== 'place') c[k] = { ...JSON.parse(JSON.stringify(v)), ...c[k] };
    const g = c.game; delete g.prize; delete g.code; // the first version of the game gave everyone the same offer
    if (g.text === 'He is hiding behind one of these trees. Keep looking until you find him, and get a special offer.') g.text = extra.game.text;
    if (g.again === 'Once') g.again = 'Once per promotion';
    g.rules = g.rules.replace('Each phone number can play once.', 'Each phone number can play once per promotion.').replace('One prize per customer and per agreement.', 'One prize per customer per promotion, and one prize per agreement.');
    if (g.fine === 'One prize per person. Bring your code and photo ID to the store within 30 days.') g.fine = extra.game.fine;
    if (g.rules === 'EXAMPLE: put the approved game rules here.') g.rules = extra.game.rules;
    if (g.fine === 'One prize per person. Show your code at the store to use it.') g.fine = extra.game.fine;
    if (g.fine === 'Everyone who finds him gets the same offer. Ask the store for details.') g.fine = extra.game.fine;
    extra.place.forEach(([id, after]) => { if (!c.order.some(o => o.id === id)) c.order.splice(c.order.findIndex(o => o.id === after) + 1, 0, { id, on: true }); });
    return c;
  };
  // Online application: same questions as texascitypremier.com/application
  const states = 'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',');
  const F = (name, label, req, type = 'text', auto = 'off') => `<label>${t(label)}${req ? ' <i>*</i>' : ''}<input name="${name}" type="${type}" maxlength="120" autocomplete="${auto}"${req ? ' required' : ''}></label>`;
  const Q = (name, label, opts, req, pick) => `<label>${t(label)}${req ? ' <i>*</i>' : ''}<select name="${name}"${req ? ' required' : ''}>${pick ? '' : '<option value="">' + t('Choose an option') + '</option>'}${opts.map(o => `<option value="${o}"${o === pick ? ' selected' : ''}>${states.includes(o) || o === 'Texas City' ? o : t(o)}</option>`).join('')}</select></label>`;
  const ok = () => `<span>${t('I am applying for rental, and am over 18 years of age.')}</span>`;
  window.renderApplication = draft => `<section class="apply"><h1>${t('Online Application Form')}</h1>
${draft ? `<p class="testing">${t('This form is a draft for testing. Please enter made-up information only.')}</p>` : ''}
<form id="application"><input type="hidden" name="language" value="${lang === 'es' ? 'Spanish' : 'English'}">
<p class="tiny muted">${t('Fields marked * are required.')}</p>
<fieldset><legend>${t('Preferred store')}</legend><div class="fg">${Q('store', 'Store', ['Texas City'], true, 'Texas City')}</div></fieldset>
<fieldset><legend>${t('Renter information')}</legend><div class="fg">${F('firstName', 'First name', 1, 'text', 'given-name')}${F('lastName', 'Last name', 1, 'text', 'family-name')}${F('cell', 'Cell phone', 1, 'tel', 'tel')}${F('email', 'Email address', 1, 'email', 'email')}${Q('sex', 'Sex', ['Male', 'Female', 'Prefer not to say'])}${F('birthDate', 'Birth date', 0, 'date', 'bday')}${F('street', 'Street address', 1, 'text', 'street-address')}${F('city', 'City', 1, 'text', 'address-level2')}${Q('state', 'State', states, true, 'Texas')}${F('zip', 'ZIP', 1, 'text', 'postal-code')}</div></fieldset>
<fieldset><legend>${t('Renter employer and income')}</legend><div class="fg">${F('employer', 'Employer or source of income')}${F('employerPhone', 'Phone', 0, 'tel')}${F('jobTitle', 'Job title')}${Q('takeHomePay', 'Take home pay', ['Weekly', 'Bi-Weekly', 'Monthly', 'Semi-Monthly'])}${F('employmentLength', 'Length of employment')}${Q('payDay', 'Pay day', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])}</div></fieldset>
<fieldset><legend>${t('Co-renter information')}</legend><div class="fg">${F('coFirstName', 'Co-renter first name')}${F('coLastName', 'Co-renter last name')}</div></fieldset>
<fieldset><legend>${t('Personal references')}</legend>${[1, 2, 3, 4, 5, 6].map(n => `<div class="fg three" role="group" aria-label="${t('Reference')} ${n}">${F('ref' + n + 'Name', 'Name')}${F('ref' + n + 'Phone', 'Phone', 0, 'tel')}${F('ref' + n + 'Relationship', 'Relationship')}</div>`).join('')}</fieldset>
<fieldset><legend>${t('Release of information to Texas City Premier (please read before signing)')}</legend>
<p>${t('The Information I(we) have provided on this form is correct. I authorize confirmation of all information that I(we) have provided. Texas City Premier may contact any person or company that is listed above, and I(we) fully release all parties from all liability from any damage that may result. My(our) Signature(s) below indicate that, for the purpose of confirmation, I(we) have voluntarily waived the protection of all rights to privacy laws. I also agree to accept messages from Texas City Premier regarding special sales or product offers via US mail, voice, email or text, and understand that I may opt-out at any time. This order may be rejected if any information provided above is found to be false.')}</p>
<div class="fg two"><div><b>${t('For renter')} <i>*</i></b><label class="check"><input type="checkbox" name="renterOver18" value="Yes" required>${ok()}</label></div><div><b>${t('For co-renter')}</b><label class="check"><input type="checkbox" name="coRenterOver18" value="Yes">${ok()}</label></div></div></fieldset>
<p id="apply-error" role="alert"></p><button type="submit" class="btn primary">${t('Submit application')}</button>
</form></section>`;
  window.renderService = draft => `<section class="apply"><h1>${t('Service Request')}</h1>
${draft ? `<p class="testing">${t('This form is a draft for testing. Please enter made-up information only.')}</p>` : ''}
<p>${t('If you smell gas or see smoke or fire, leave right away and call 911.')}</p>
<form id="service"><input type="hidden" name="language" value="${lang === 'es' ? 'Spanish' : 'English'}">
<p class="tiny muted">${t('Fields marked * are required.')}</p>
<fieldset><legend>${t('Your information')}</legend><div class="fg">${F('name', 'Full name', 1, 'text', 'name')}${F('phone', 'Phone', 1, 'tel', 'tel')}${F('email', 'Email address', 0, 'email', 'email')}${F('street', 'Street address', 1, 'text', 'street-address')}${F('city', 'City', 1, 'text', 'address-level2')}${F('zip', 'ZIP', 1, 'text', 'postal-code')}</div></fieldset>
<fieldset><legend>${t('What needs service')}</legend><div class="fg">${F('item', 'Item, such as washer or sofa', 1)}${Q('problem', 'Type of problem', ['Not working', 'Damaged', 'Missing part', 'Delivery or setup', 'Other'], 1)}${Q('bestTime', 'Best time to call', ['Morning', 'Afternoon', 'Any time'])}</div>
<label class="full">${t('What is happening?')} <i>*</i><textarea name="details" rows="5" maxlength="1000" required></textarea></label>
<label class="full">${t('Photos (optional, up to 3)')}<input type="file" id="photos" accept="image/*" multiple></label></fieldset>
<p id="apply-error" role="alert"></p><button type="submit" class="btn primary">${t('Send request')}</button>
</form></section>`;
  window.renderPage = (c, inside) => {
    const m = c.menu, f = c.footer, P = 'https://www.premierrents.com';
    const was = group; group = 'announce'; const news = live(c.announce?.items).filter(x => x.text), note = (seen ? news : news.slice(0, 1)).map(x => `<div class="announce ${/navy|red/i.test(x.color) ? x.color.toLowerCase() : 'gold'}" data-section="announce"><span>${t(x.text)}</span>${x.cta ? ` <a href="${u(x.link)}">${t(x.cta)}</a>` : ''}</div>`).join(''); group = was;
    return `${note}<div data-section="menu">
<nav class="utility" aria-label="${t('Utility')}"><div class="wrap">
  <a class="store" href="${P}/stores"><span class="dot"></span><span>${e(m.storeName)} · <u>${t('change store')}</u></span></a>
  <a class="pay" href="${P}/make-a-payment"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span>${t('Make a payment')}</span></a>
  ${each(m.top, x => `<a href="${u(x.link)}">${t(x.text)}</a>`)}<span class="right"><span class="lang">${lang === 'es' ? '<a href="?lang=en" lang="en" data-lang="en">English</a> | <b aria-current="true">Español</b>' : '<b aria-current="true">English</b> | <a href="?lang=es" lang="es" data-lang="es">Español</a>'}</span><a class="app-link" href="https://mypremier.co/r/GETAPP">${t('Get the app')}</a></span>
</div></nav>
<header class="masthead"><div class="wrap top">
  <a class="logo" href="${P}/"><img src="${im(m.logo)}" alt="PREMIER RENTAL-PURCHASE"></a>
  <form class="search" role="search"><input type="search" placeholder="${t(m.search)}" aria-label="${t('Search products')}"><button type="submit" class="go">${t('Search')}</button></form>
  <div class="acct"><a href="${P}/signin"><small>${t('Hello, sign in')}</small><span>${t('Account & agreements')}</span></a><a href="${P}/signin"><small>${t('Saved')}</small><span>${t('Favorites')}</span></a><a href="${P}/cart">${t('Cart')}</a></div>
</div>
<nav class="depts" aria-label="${t('Departments')}"><div class="wrap">${each(m.items, x => `<a${x.gold ? ' class="hot"' : ''} href="${u(x.link)}">${t(x.text)}${x.count ? ` <span class="n">${e(x.count)}</span>` : ''}</a>`)}</div></nav></header>
</div>
<main><div class="wrap">
${inside || each((c.order || []).filter(o => o.on && S[o.id] && inDates(o)), o => (group = o.id, '') + `<section data-section="${o.id}" class="${S[o.id][0]}">${S[o.id][1](c[o.id])}</section>\n`)}</div></main>${group = 'footer', ''}
<footer class="footer" data-section="footer"><div class="wrap cols">${each(f.cols, (k, i) => `<div class="col"><b>${t(k.title)}</b>${each(k.links, l => `<a${i === f.cols.length - 1 ? ' class="app"' : ''} href="${u(l.link)}">${t(l.text)}</a>`)}</div>`)}</div>
<div class="copy">${t(f.copy)}</div></footer>
<div id="compare" data-l="${e(JSON.stringify(Object.fromEntries(['Compare', 'Compare items', 'Clear', 'Close', 'Remove', 'Choose at least 2', 'You can compare up to 3 items', 'Condition', 'Weekly price', 'Number of payments', 'Total of payments', 'Cash price', 'Stock #', 'Total of payments does not include tax or optional services.'].map(k => [k, tr(k)]))))}"></div>
<div class="pat"><i>P</i><span>PAT</span></div>`;
  };
})();
