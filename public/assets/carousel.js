// Banner and video carousels. Forms do nothing in this draft; the live site's own code handles them.
(function () {
  let i = 0, paused = false;
  const all = () => [...document.querySelectorAll('.slide')];
  function show(n) { const s = all(); if (!s.length) return; i = (n + s.length) % s.length; s.forEach((e, k) => e.classList.toggle('on', k === i)); document.querySelector('.ctl .count').textContent = `${i + 1} ${document.querySelector('.ctl').dataset.wOf || 'of'} ${s.length}`; }
  window.showSlide = () => show(i);
  document.addEventListener('click', e => { const b = e.target.closest('.ctl button'); if (!b) return; e.preventDefault();
    if ('prev' in b.dataset) show(i - 1); else if ('next' in b.dataset) show(i + 1); else { paused = !paused; b.textContent = b.parentElement.dataset[paused ? 'wPlay' : 'wPause']; } });
  document.addEventListener('click', e => { const b = e.target.closest('.vbtn'); if (b) { const v = b.parentElement.querySelector('.vids'); v.scrollBy({ left: b.dataset.v * v.clientWidth, behavior: 'smooth' }); } });
  document.addEventListener('submit', e => e.preventDefault());
  setInterval(() => { if (!paused) show(i + 1); }, 6000);
})();
