(async function () {
  const page = document.getElementById('page');
  const draw = c => { page.innerHTML = renderPage(c); showSlide(); };
  const esc = s => { const d = document.createElement('i'); d.textContent = tr(s); return d.innerHTML; };
  function application(c) {
    page.innerHTML = renderPage(c, renderApplication(true));
    const f = document.getElementById('application'), err = document.getElementById('apply-error'), b = f.querySelector('[type=submit]');
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = ''; b.disabled = true; b.textContent = tr('Sending...');
      try {
        const r = await fetch('/api/applications', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
        if (!r.ok) throw 0;
        const box = f.closest('.apply'); box.innerHTML = `<h1 tabindex="-1">${esc('Application sent')}</h1><p>${esc('The Texas City store has your application and will contact you. Sending it is not an approval.')}</p><p>${esc('Questions? Call')} <a href="tel:4099089600">409-908-9600</a>.</p><p><a class="btn" href="/">${esc('Back to the store page')}</a></p>`;
        box.querySelector('h1').focus(); scrollTo(0, 0);
      } catch { err.textContent = tr('Your application was not sent. Nothing you typed was lost. Please try again, or call 409-908-9600.'); b.disabled = false; b.textContent = tr('Submit application'); }
    });
  }
  if (window.parent !== window) { // inside the admin preview
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.content) { setLanguage(e.data.lang, e.data.dict); draw(e.data.content); }
      if (e.data.goto) document.querySelector('[data-section="' + e.data.goto + '"]')?.scrollIntoView({ block: 'start' });
    });
    document.addEventListener('click', e => { if (e.target.closest('.ctl, .vbtn, video')) return; e.preventDefault();
      const s = e.target.closest('[data-section]'); if (s) parent.postMessage({ open: s.dataset.section }, location.origin); });
    parent.postMessage({ ready: true }, location.origin);
    return;
  }
  document.body.classList.add('has-bar');
  document.body.insertAdjacentHTML('beforeend', '<div id="draft-bar"><span>DRAFT for review. Not the live site.</span><a href="/admin.html">Admin panel</a></div>');
  try {
    let r = await fetch('/api/content');
    if (r.status === 204) r = await fetch('/content/original.json');
    if (!r.ok) throw 0;
    const c = upgrade(await r.json(), await (await fetch('/content/additions.json')).json());
    const spanish = { ...await (await fetch('/content/spanish.json')).json(), ...c.es };
    let saved; try { saved = localStorage.getItem('lang'); } catch { /* storage is off */ }
    const lang = (new URLSearchParams(location.search).get('lang') || saved) === 'es' ? 'es' : 'en';
    try { localStorage.setItem('lang', lang); } catch { /* storage is off */ }
    setLanguage(lang, spanish); document.documentElement.lang = lang;
    if (page.dataset.view === 'application') application(c); else draw(c);
  } catch { page.innerHTML = '<p style="padding:40px">The page content could not be loaded. Refresh to try again.</p>'; }
})();
