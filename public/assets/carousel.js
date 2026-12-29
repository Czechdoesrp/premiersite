// Banners, videos, compare and the game. Forms do nothing in this draft; the live site's own code handles them.
(function () {
  let i = 0, paused = false;
  const all = () => [...document.querySelectorAll('.slide')];
  function show(n) { const s = all(); if (!s.length) return; i = (n + s.length) % s.length; s.forEach((e, k) => e.classList.toggle('on', k === i)); document.querySelector('.ctl .count').textContent = `${i + 1} ${document.querySelector('.ctl').dataset.wOf || 'of'} ${s.length}`; }
  window.showSlide = () => { show(i); resumeGame(); tick(); };
  document.addEventListener('click', e => { const b = e.target.closest('.ctl button'); if (!b) return; e.preventDefault();
    if ('prev' in b.dataset) show(i - 1); else if ('next' in b.dataset) show(i + 1); else { paused = !paused; b.textContent = b.parentElement.dataset[paused ? 'wPlay' : 'wPause']; } });
  document.addEventListener('click', e => { const b = e.target.closest('.vbtn'); if (b) { const v = b.parentElement.querySelector('.vids'); v.scrollBy({ left: b.dataset.v * v.clientWidth, behavior: 'smooth' }); } });
  document.addEventListener('submit', e => e.preventDefault());

  // Game: keep looking until you find it. Everyone who plays gets the same offer.
  let spot = -1;
  const key = g => 'found:' + g.querySelector('.spots').dataset.code;
  function reveal(g, focus) { g.querySelector('.offer').hidden = false; g.querySelector('.gmsg').textContent = ''; if (focus) g.querySelector('.offer h3').focus(); }
  window.resumeGame = () => { const g = document.querySelector('.game'); try { if (g && localStorage.getItem(key(g))) { g.querySelector('.spot').classList.add('found'); g.querySelectorAll('.spot').forEach(b => { b.disabled = true; }); reveal(g); } } catch { /* storage is off */ } };
  document.addEventListener('click', e => {
    const b = e.target.closest('.spot'), again = e.target.closest('[data-again]'), g = e.target.closest('.game'); if (!g || (!b && !again)) return;
    const all = [...g.querySelectorAll('.spot')];
    if (again) { try { localStorage.removeItem(key(g)); } catch { /* storage is off */ } spot = -1; all.forEach(x => { x.disabled = false; x.classList.remove('found', 'empty'); }); g.querySelector('.offer').hidden = true; all[0].focus(); return; }
    if (spot < 0) spot = Math.floor(Math.random() * all.length);
    b.disabled = true;
    if (all.indexOf(b) !== spot) { b.classList.add('empty'); g.querySelector('.gmsg').textContent = g.querySelector('.spots').dataset.no; return; }
    b.classList.add('found'); all.forEach(x => { x.disabled = true; }); try { localStorage.setItem(key(g), '1'); } catch { /* storage is off */ } reveal(g, true);
  });

  // Deal of the week countdown
  function tick() {
    document.querySelectorAll('.clock').forEach(k => {
      const s = Math.max(0, Math.floor((k.dataset.end - Date.now()) / 1000)), v = { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, min: Math.floor(s / 60) % 60, sec: s % 60 };
      k.querySelectorAll('[data-u]').forEach(b => { b.textContent = b.dataset.u === 'days' ? v.days : String(v[b.dataset.u]).padStart(2, '0'); });
      if (s) return;
      const d = k.closest('.deal'); if (k.dataset.hide) { d.replaceChildren(); return; }
      d.querySelector('.left')?.remove(); d.querySelector('.dover').hidden = false; const go = d.querySelector('.dgo'); if (go) go.hidden = true; k.remove();
    });
  }
  window.startClock = tick; setInterval(tick, 1000);

  // Compare up to 3 products
  const picked = new Map(), L = k => { try { return JSON.parse(document.getElementById('compare').dataset.l)[k] || k; } catch { return k; } };
  const make = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const button = (text, f, cls) => { const b = make('button', text, cls); b.type = 'button'; b.onclick = f; return b; };
  const num = v => Number(String(v).replace(/[^\d.]/g, '')), money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function sync() { document.querySelectorAll('.card[data-item]').forEach(c => { c.querySelector('.cmp input').checked = picked.has(JSON.parse(c.dataset.item).stock); }); tray(); }
  function tray(note) {
    const box = document.getElementById('compare'); box.replaceChildren(); document.body.classList.toggle('comparing', picked.size > 0); if (!picked.size) return;
    const t = make('div', null, 'tray'), msg = make('span', note || (picked.size < 2 ? L('Choose at least 2') : [...picked.values()].map(p => p.name).join(' · '))); msg.setAttribute('role', 'status');
    const go = button(L('Compare') + ' (' + picked.size + ')', table, 'btn gold sm'); go.disabled = picked.size < 2;
    t.append(msg, go, button(L('Clear'), () => { picked.clear(); sync(); }, 'btn sm')); box.append(t);
  }
  function table() {
    const d = make('dialog', null, 'cmpbox'), scroll = make('div', null, 'scroll'), tb = make('table'), ps = [...picked.values()];
    const row = (label, f) => { const r = make('tr'); const h = make('th', label); h.scope = 'row'; r.append(h, ...ps.map(p => { const c = make('td'); c.append(f(p)); return c; })); tb.append(r); };
    row('', p => { const w = make('div'), i = make('img'); i.src = p.img; i.alt = ''; w.append(i, make('b', p.name), make('div', p.brand, 'small muted'), button(L('Remove'), () => { picked.delete(p.stock); sync(); d.close(); if (picked.size > 1) table(); }, 'btn ghost sm')); return w; });
    row(L('Condition'), p => p.cond || ''); row(L('Weekly price'), p => '$' + p.price); row(L('Number of payments'), p => p.payments);
    row(L('Total of payments') + '*', p => { const v = num(p.price) * num(p.payments); return v ? money(Math.round(v * 100) / 100) : ''; });
    row(L('Cash price'), p => '$' + p.cash); row(L('Stock #'), p => p.stock);
    scroll.append(tb); d.append(make('h2', L('Compare items')), scroll, make('p', '* ' + L('Total of payments does not include tax or optional services.'), 'tiny muted'), button(L('Close'), () => d.close(), 'btn primary'));
    d.onclose = () => d.remove(); document.body.append(d); d.showModal();
  }
  document.addEventListener('change', e => { const x = e.target.closest('.cmp input'); if (!x) return; const card = x.closest('.card'), p = JSON.parse(card.dataset.item);
    if (!x.checked) picked.delete(p.stock); else if (picked.size >= 3) { x.checked = false; tray(L('You can compare up to 3 items')); return; } else picked.set(p.stock, { ...p, img: card.querySelector('.ph img').src }); sync(); });

  resumeGame(); tick();
  setInterval(() => { if (!paused) show(i + 1); }, 6000);
})();
