(async function () {
  const page = document.getElementById('page');
  const draw = c => { page.innerHTML = renderPage(c); showSlide(); };
  if (window.parent !== window) { // inside the admin preview
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.content) draw(e.data.content);
      if (e.data.goto) document.querySelector('[data-section="' + e.data.goto + '"]')?.scrollIntoView({ block: 'start' });
    });
    document.addEventListener('click', e => { if (e.target.closest('.ctl')) return; e.preventDefault();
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
    draw(await r.json());
  } catch { page.innerHTML = '<p style="padding:40px">The page content could not be loaded. Refresh to try again.</p>'; }
})();
