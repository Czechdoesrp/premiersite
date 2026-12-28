// Turns the saved content into the page. Used by the page itself, the admin preview and the developer export.
(function () {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const u = s => { s = String(s ?? '').trim(); return /^(https?:|tel:|mailto:|\/|#)/i.test(s) ? e(s) : '#'; };
  const im = s => { s = String(s ?? '').trim(); return /^(https?:|\/|data:image\/)/i.test(s) ? e(s) : ''; };
  const vid = (s, title) => { // YouTube link, video link or uploaded video
    s = String(s ?? '').trim();
    const y = s.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (y) return `<iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="${e(title)}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    return /^(https:|\/)/i.test(s) ? `<video controls playsinline preload="metadata" src="${e(s)}" aria-label="${e(title)}"></video>` : '<div class="novid">Video coming soon</div>';
  };
  const each = (l, f) => (l || []).map(f).join('');
  const heart = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.2-8.5 11.2-8.5 11.2z"/></svg>';
  const card = p => `
<article class="card">
  <button type="button" class="fav" aria-label="Add to favorites">${heart}</button>
  <a class="ph" href="${u(p.link)}"><img src="${im(p.img)}" alt="${e(p.name)}" loading="lazy"></a>
  <div class="tags">${p.badge ? `<span class="badge">${e(p.badge)}</span>` : ''}${p.cond ? `<span class="badge ${/^new$/i.test(p.cond) ? 'new' : 'used'}">${e(p.cond)}</span>` : ''}</div>
  <div class="brand">${e(p.brand)}</div>
  <a class="name" href="${u(p.link)}">${e(p.name)}</a>
  <div><span class="price">$${e(p.price)}</span> <span class="per">/ week*</span></div>
  <div class="meta">${e(p.payments)} payments · cash $${e(p.cash)}</div>
  <div class="stock">In stock today</div>
  <div class="meta no">Stock # ${e(p.stock)}</div>
  <button type="button" class="btn primary sm">Add to cart</button>
</article>`;
  const head = (t, m, l, h = 'h2') => `<div class="row between"><${h}>${e(t)}</${h}><a class="b small" href="${u(l)}">${e(m)}</a></div>`;
  const S = {
    store: ['store-strip', s => `
<div>
  <div class="store-brand">${e(s.brand)}</div>
  <h1>${e(s.title)} <span>${e(s.city)}</span></h1>
  <p class="store-intro">${e(s.intro)}</p>
  <div class="addr"><span>${e(s.address)} · ${e(s.phone)}</span>${s.hours ? ` <span class="badge open">${e(s.hours)}</span>` : ''}</div>
  <a class="chip" href="#reviews"><span class="stars">★</span><b>${e(s.rating)}</b><span>· ${e(s.ratingText)}</span></a>
</div>
<div class="row" style="gap:8px">${s.apply ? `<a class="btn primary sm" href="${u(s.applyLink)}">${e(s.apply)}</a>` : ''}<a class="btn sm" href="https://www.premierrents.com/stores">Hours, map &amp; contact</a><a class="btn ghost sm" href="tel:${e(String(s.phone).replace(/[^\d+]/g, ''))}">Call</a><a class="btn ghost sm" href="https://www.premierrents.com/locations">Change store</a></div>`],
    banners: ['stack g16', s => `
${(s.items || []).length ? `<div class="hero">${each(s.items, (b, i) => `
  <a class="slide${i ? '' : ' on'}" href="${u(b.link)}"><img src="${im(b.img)}" alt="${e(b.alt)}"></a>`)}
  <div class="ctl"><button type="button" data-prev aria-label="Previous banner">‹</button><span class="count">1 of ${s.items.length}</span><button type="button" data-next aria-label="Next banner">›</button><button type="button" data-pause>Pause</button></div>
</div>` : ''}
<div class="grid g2 promos">${each(s.promos, (p, i) => `
  <a class="promo${i ? '' : ' warm'}" href="${u(p.link)}"><span class="eye">${e(p.eye)}</span><span class="t">${e(p.title)}</span><span class="small muted">${e(p.text)}</span><span class="small go">${e(p.cta)}</span></a>`)}
</div>`],
    promo: ['promoted', s => { const l = (s.items || []).filter(p => p.show !== 'no'); return l.length ? `<h2>${e(s.title)}</h2><div class="pgrid">${each(l, p => `
<article class="pcard"><div class="pinfo"><h3>${e(p.name)}</h3><p>${e(p.text)}</p>${p.terms ? `<p class="tiny muted">${e(p.terms)}</p>` : ''}<a class="btn primary sm" href="${u(p.link)}">${e(p.cta || 'Get it now')}</a></div><img src="${im(p.img)}" alt="${e(p.name)}" loading="lazy">${p.price ? `<div class="pprice"><b><sup>$</sup>${e(p.price)}</b><span>/ week*</span></div>` : ''}</article>`)}</div>` : ''; }],
    whatsnew: ['whatsnew', s => `<h2 class="shout"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 26h10L44 10v44L18 38H8z" fill="#FFCB6B"/><path d="M14 38h10l5 16h-9z" fill="#DCE4EF"/><path d="M50 22c5 5 5 15 0 20M55 15c9 9 9 25 0 34" fill="none" stroke="#FFCB6B" stroke-width="4" stroke-linecap="round"/></svg><span><span class="script">${e(s.script)}</span> <span class="caps">${e(s.title)}</span></span></h2>
<div class="vrow"><button type="button" class="vbtn" data-v="-1" aria-label="Previous videos">‹</button><div class="vids">${each(s.items, v => `
  <figure>${vid(v.video, v.title)}<figcaption>${e(v.title)}</figcaption></figure>`)}
</div><button type="button" class="vbtn" data-v="1" aria-label="More videos">›</button></div>`],
    perks: ['perks', s => `<div class="pv">${vid(s.video, s.title)}</div><div class="pt"><h2>${e(s.title)} <span class="script">${e(s.script)}</span></h2>${s.cta ? `<a class="btn gold" href="${u(s.link)}">${e(s.cta)}</a>` : ''}</div>`],
    categories: ['stack g16', s => `${head(s.title, s.more, s.link)}
<div class="grid g8">${each(s.items, t => `
  <a class="tile" href="${u(t.link)}"><span class="ph"><img src="${im(t.img)}" alt=""></span><span><span class="name">${e(t.name)}</span><br><span class="count">${e(t.count)}</span></span></a>`)}
</div>`],
    available: ['stack g16', s => `${head(s.title, s.more, s.link)}<div class="grid g5">${each(s.items, card)}</div>`],
    deals: ['grid g2 split', s => [1, 2].map(n => `<div class="stack">${head(s['title' + n], s['more' + n], s['link' + n], 'h3')}<div class="grid g3" style="gap:12px">${each(s['items' + n], card)}</div></div>`).join('')],
    how: ['how', s => `<div class="row between"><h2>${e(s.title)}</h2><a class="btn primary" href="${u(s.link)}">${e(s.cta)}</a></div>
<div class="grid g3" style="gap:28px">${each(s.items, (x, i) => `<div class="step"><div class="avatar">${i + 1}</div><b>${e(x.title)}</b><p>${e(x.text)}</p></div>`)}</div>`],
    reviews: ['stack', s => `<h2 id="reviews">${e(s.title)}</h2>
<div class="rating"><span class="num">${e(s.rating)}</span><span class="stars">★★★★★</span><div class="txt"><b>${e(s.from)}</b><span class="small muted">${e(s.asof)}</span></div><div class="row" style="gap:8px"><a class="btn primary sm" href="${u(s.link)}">Read all reviews on Google</a><a class="btn sm" href="${u(s.link)}">Write a Google review</a></div></div>
<div class="reviews">${each(s.items, r => `<div class="review"><div class="hd"><span class="stars">★★★★★</span><span><b>${e(r.name)}</b><span class="muted"> · ${e(r.date)}</span></span></div>${r.text ? `<p>${e(r.text)}</p>` : ''}</div>`)}</div>
<p class="tiny muted">${e(s.note)}</p>`],
    faq: ['stack', s => `<h2>${e(s.title)}</h2><div class="faq">${each(s.items, (x, i) => `<details${i ? '' : ' open'}><summary>${e(x.q)}</summary><p>${e(x.a)}</p></details>`)}</div>`],
    delivery: ['stack', s => `<h2>${e(s.title)}</h2><p style="color:var(--body)">${e(s.text)}</p>
<form class="zip"><label for="zip">${e(s.label)}</label><input id="zip" inputmode="numeric" maxlength="10" placeholder="77591"><button type="submit" class="btn primary sm">${e(s.button)}</button></form>`],
    brands: ['stack', s => `<h2>${e(s.title)}</h2><div class="brands">${each(s.items, b => `<a class="brandtile" href="${u(b.link)}"><b>${e(b.name)}</b><span>${e(b.count)}</span></a>`)}</div>`],
    about: ['about', s => `<div class="stack" style="gap:10px"><h2>${e(s.title)}</h2><p>${e(s.p1)}</p><p>${e(s.p2)}</p></div>${s.img ? `<img src="${im(s.img)}" alt="${e(s.title)}">` : ''}`],
    legal: ['legal', s => `<p>${e(s.text)}</p>`]
  };
  // Adds sections built after December 28 to content that was saved before they existed.
  window.upgrade = (c, extra) => {
    for (const [k, v] of Object.entries(extra)) if (k !== 'place') c[k] = { ...JSON.parse(JSON.stringify(v)), ...c[k] };
    extra.place.forEach(([id, after]) => { if (!c.order.some(o => o.id === id)) c.order.splice(c.order.findIndex(o => o.id === after) + 1, 0, { id, on: true }); });
    return c;
  };
  // Online application: same questions as texascitypremier.com/application
  const states = 'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',');
  const F = (name, label, req, type = 'text', auto = 'off') => `<label>${label}${req ? ' <i>*</i>' : ''}<input name="${name}" type="${type}" maxlength="120" autocomplete="${auto}"${req ? ' required' : ''}></label>`;
  const Q = (name, label, opts, req, pick) => `<label>${label}${req ? ' <i>*</i>' : ''}<select name="${name}"${req ? ' required' : ''}>${pick ? '' : '<option value="">Choose an option</option>'}${opts.map(o => `<option${o === pick ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
  const ok = '<span>I am applying for rental, and am over 18 years of age.</span>';
  window.renderApplication = draft => `<section class="apply"><h1>Online Application Form</h1>
${draft ? '<p class="testing">This form is a draft for testing. Please enter made-up information only.</p>' : ''}
<form id="application">
<p class="tiny muted">Fields marked * are required.</p>
<fieldset><legend>Preferred store</legend><div class="fg">${Q('store', 'Store', ['Texas City'], true, 'Texas City')}</div></fieldset>
<fieldset><legend>Renter information</legend><div class="fg">${F('firstName', 'First name', 1, 'text', 'given-name')}${F('lastName', 'Last name', 1, 'text', 'family-name')}${F('cell', 'Cell phone', 1, 'tel', 'tel')}${F('email', 'Email address', 1, 'email', 'email')}${Q('sex', 'Sex', ['Male', 'Female', 'Prefer not to say'])}${F('birthDate', 'Birth date', 0, 'date', 'bday')}${F('street', 'Street address', 1, 'text', 'street-address')}${F('city', 'City', 1, 'text', 'address-level2')}${Q('state', 'State', states, true, 'Texas')}${F('zip', 'ZIP', 1, 'text', 'postal-code')}</div></fieldset>
<fieldset><legend>Renter employer and income</legend><div class="fg">${F('employer', 'Employer or source of income')}${F('employerPhone', 'Phone', 0, 'tel')}${F('jobTitle', 'Job title')}${Q('takeHomePay', 'Take home pay', ['Weekly', 'Bi-Weekly', 'Monthly', 'Semi-Monthly'])}${F('employmentLength', 'Length of employment')}${Q('payDay', 'Pay day', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])}</div></fieldset>
<fieldset><legend>Co-renter information</legend><div class="fg">${F('coFirstName', 'Co-renter first name')}${F('coLastName', 'Co-renter last name')}</div></fieldset>
<fieldset><legend>Personal references</legend>${[1, 2, 3, 4, 5, 6].map(n => `<div class="fg three" role="group" aria-label="Reference ${n}">${F('ref' + n + 'Name', 'Name')}${F('ref' + n + 'Phone', 'Phone', 0, 'tel')}${F('ref' + n + 'Relationship', 'Relationship')}</div>`).join('')}</fieldset>
<fieldset><legend>Release of information to Texas City Premier (please read before signing)</legend>
<p>The Information I(we) have provided on this form is correct. I authorize confirmation of all information that I(we) have provided. Texas City Premier may contact any person or company that is listed above, and I(we) fully release all parties from all liability from any damage that may result. My(our) Signature(s) below indicate that, for the purpose of confirmation, I(we) have voluntarily waived the protection of all rights to privacy laws. I also agree to accept messages from Texas City Premier regarding special sales or product offers via US mail, voice, email or text, and understand that I may opt-out at any time. This order may be rejected if any information provided above is found to be false.</p>
<div class="fg two"><div><b>For renter <i>*</i></b><label class="check"><input type="checkbox" name="renterOver18" value="Yes" required>${ok}</label></div><div><b>For co-renter</b><label class="check"><input type="checkbox" name="coRenterOver18" value="Yes">${ok}</label></div></div></fieldset>
<p id="apply-error" role="alert"></p><button type="submit" class="btn primary">Submit application</button>
</form></section>`;
  window.renderPage = (c, inside) => {
    const m = c.menu, f = c.footer, P = 'https://www.premierrents.com';
    return `<div data-section="menu">
<nav class="utility" aria-label="Utility"><div class="wrap">
  <a class="store" href="${P}/stores"><span class="dot"></span><span>${e(m.storeName)} · <u>change store</u></span></a>
  <a class="pay" href="${P}/make-a-payment"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg><span>Make a payment</span></a>
  ${each(m.top, t => `<a href="${u(t.link)}">${e(t.text)}</a>`)}<span class="right"><a href="https://mypremier.co/r/GETAPP">Get the app</a></span>
</div></nav>
<header class="masthead"><div class="wrap top">
  <a class="logo" href="${P}/"><img src="${im(m.logo)}" alt="PREMIER RENTAL-PURCHASE"></a>
  <form class="search" role="search"><input type="search" placeholder="${e(m.search)}" aria-label="Search products"><button type="submit" class="go">Search</button></form>
  <div class="acct"><a href="${P}/signin"><small>Hello, sign in</small><span>Account &amp; agreements</span></a><a href="${P}/signin"><small>Saved</small><span>Favorites</span></a><a href="${P}/cart">Cart</a></div>
</div>
<nav class="depts" aria-label="Departments"><div class="wrap">${each(m.items, t => `<a${t.gold ? ' class="hot"' : ''} href="${u(t.link)}">${e(t.text)}${t.count ? ` <span class="n">${e(t.count)}</span>` : ''}</a>`)}</div></nav></header>
</div>
<main><div class="wrap">
${inside || each((c.order || []).filter(o => o.on && S[o.id]), o => `<section data-section="${o.id}" class="${S[o.id][0]}">${S[o.id][1](c[o.id])}</section>\n`)}</div></main>
<footer class="footer" data-section="footer"><div class="wrap cols">${each(f.cols, (k, i) => `<div class="col"><b>${e(k.title)}</b>${each(k.links, l => `<a${i === f.cols.length - 1 ? ' class="app"' : ''} href="${u(l.link)}">${e(l.text)}</a>`)}</div>`)}</div>
<div class="copy">${e(f.copy)}</div></footer>
<div class="pat"><i>P</i><span>PAT</span></div>`;
  };
})();
