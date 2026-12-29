(async function () {
  const page = document.getElementById('page');
  const draw = c => { page.innerHTML = renderPage(c); showSlide(); };
  const esc = s => { const d = document.createElement('i'); d.textContent = tr(s); return d.innerHTML; };
  const FORMS = {
    application: { form: d => renderApplication(d), url: '/api/applications', button: 'Submit application', done: ['Application sent', 'The Texas City store has your application and will contact you. Sending it is not an approval.'], fail: 'Your application was not sent. Nothing you typed was lost. Please try again, or call 409-908-9600.' },
    service: { form: d => renderService(d), url: '/api/service', button: 'Send request', done: ['Request sent', 'The Texas City store has your service request and will call you.'], fail: 'Your request was not sent. Nothing you typed was lost. Please try again, or call 409-908-9600.' }
  };
  async function small(file) { // makes phone photos small enough to send
    const b = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(b.width, b.height)), cv = document.createElement('canvas');
    cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k); const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(b, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', 0.8);
  }
  function formPage(c, k) {
    page.innerHTML = renderPage(c, k.form(true));
    const f = page.querySelector('.apply form'), err = document.getElementById('apply-error'), b = f.querySelector('[type=submit]'), pick = document.getElementById('photos');
    f.addEventListener('submit', async e => {
      e.preventDefault(); err.textContent = '';
      const files = [...(pick?.files || [])]; if (files.length > 3) { err.textContent = tr('Please choose up to 3 photos.'); return; }
      b.disabled = true; b.textContent = tr('Sending...');
      const stop = m => { err.textContent = tr(m); b.disabled = false; b.textContent = tr(k.button); };
      const data = Object.fromEntries(new FormData(f));
      try { if (pick) data.photos = await Promise.all(files.map(small)); } catch { return stop('One of those photos could not be read. Try a JPG or PNG, or send the request without it.'); }
      try {
        const r = await fetch(k.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw 0;
        const box = f.closest('.apply'); box.innerHTML = `<h1 tabindex="-1">${esc(k.done[0])}</h1><p>${esc(k.done[1])}</p><p>${esc('Questions? Call')} <a href="tel:4099089600">409-908-9600</a>.</p><p><a class="btn" href="/">${esc('Back to the store page')}</a></p>`;
        box.querySelector('h1').focus(); scrollTo(0, 0);
      } catch { stop(k.fail); }
    });
  }
  if (window.parent !== window) { // inside the admin preview
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.content) { setLanguage(e.data.lang, e.data.dict); setToday(e.data.today); draw(e.data.content); }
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
    if (FORMS[page.dataset.view]) formPage(c, FORMS[page.dataset.view]); else draw(c);
  } catch { page.innerHTML = '<p style="padding:40px">The page content could not be loaded. Refresh to try again.</p>'; }
})();
