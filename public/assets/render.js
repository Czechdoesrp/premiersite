// Turns the saved content into the page. Used by the page itself, the admin preview and the developer export.
(function () {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const u = s => { s = String(s ?? '').trim(); return /^(https?:|tel:|mailto:|\/|#)/i.test(s) ? e(s) : '#'; };
  const im = s => { s = String(s ?? '').trim(); return /^(https?:|\/|data:image\/)/i.test(s) ? e(s) : ''; };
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
<div class="row" style="gap:8px"><a class="btn sm" href="https://www.premierrents.com/stores">Hours, map &amp; contact</a><a class="btn ghost sm" href="tel:${e(String(s.phone).replace(/[^\d+]/g, ''))}">Call</a><a class="btn ghost sm" href="https://www.premierrents.com/locations">Change store</a></div>`],
    banners: ['stack g16', s => `
${(s.items || []).length ? `<div class="hero">${each(s.items, (b, i) => `
  <a class="slide${i ? '' : ' on'}" href="${u(b.link)}"><img src="${im(b.img)}" alt="${e(b.alt)}"></a>`)}
  <div class="ctl"><button type="button" data-prev aria-label="Previous banner">‹</button><span class="count">1 of ${s.items.length}</span><button type="button" data-next aria-label="Next banner">›</button><button type="button" data-pause>Pause</button></div>
</div>` : ''}
<div class="grid g2 promos">${each(s.promos, (p, i) => `
  <a class="promo${i ? '' : ' warm'}" href="${u(p.link)}"><span class="eye">${e(p.eye)}</span><span class="t">${e(p.title)}</span><span class="small muted">${e(p.text)}</span><span class="small go">${e(p.cta)}</span></a>`)}
</div>`],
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
  window.renderPage = c => {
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
${each((c.order || []).filter(o => o.on && S[o.id]), o => `<section data-section="${o.id}" class="${S[o.id][0]}">${S[o.id][1](c[o.id])}</section>\n`)}</div></main>
<footer class="footer" data-section="footer"><div class="wrap cols">${each(f.cols, (k, i) => `<div class="col"><b>${e(k.title)}</b>${each(k.links, l => `<a${i === f.cols.length - 1 ? ' class="app"' : ''} href="${u(l.link)}">${e(l.text)}</a>`)}</div>`)}</div>
<div class="copy">${e(f.copy)}</div></footer>
<div class="pat"><i>P</i><span>PAT</span></div>`;
  };
})();
