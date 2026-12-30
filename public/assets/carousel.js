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

  // Game: the player signs in, the server picks the prize, and the game reveals it.
  let spot = -1, won = null;
  const keep = v => { try { if (v === undefined) return JSON.parse(localStorage.getItem('game-prize')); if (v) localStorage.setItem('game-prize', JSON.stringify(v)); else localStorage.removeItem('game-prize'); } catch { /* storage is off */ } return null; };
  function reveal(g, focus) {
    if (!won) return;
    g.querySelector('.gform').hidden = g.querySelector('.gplay').hidden = g.querySelector('.glast').hidden = true; g.querySelector('.gframe')?.replaceChildren();
    g.querySelector('[data-prize]').textContent = window.tr ? tr(won.prize) : won.prize; g.querySelector('[data-code]').textContent = won.code;
    won.promo ??= g.querySelector('.glast').dataset.promo; g.querySelector('.offer').hidden = false; keep(won); if (focus) g.querySelector('.offer h3').focus();
  }
  window.resumeGame = () => { const g = document.querySelector('.game'), old = keep(); if (!g || !old?.code) return;
    const last = g.querySelector('.glast'); // a prize from an earlier promotion stays visible, and the player can sign in again
    if ((old.promo || 'm1') !== last.dataset.promo) { last.querySelector('b').textContent = `${window.tr ? tr(old.prize) : old.prize} (${old.code})`; last.hidden = false; return; }
    won = old; reveal(g); };
  document.addEventListener('submit', async ev => {
    const f = ev.target.closest('.gform'); if (!f) return; ev.preventDefault();
    const g = f.closest('.game'), words = JSON.parse(f.dataset.l), err = f.querySelector('.gerr'), b = f.querySelector('button'), bad = k => { err.textContent = words[k] || words.fail; f.elements[k]?.focus?.(); };
    err.textContent = '';
    if (f.elements.name.value.trim().length < 2) return bad('name');
    if (!/^1?[2-9]\d{9}$/.test(f.elements.phone.value.replace(/\D/g, ''))) return bad('phone');
    b.disabled = true; b.textContent = words.wait;
    try {
      const r = await fetch('/api/game', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: f.elements.name.value, phone: f.elements.phone.value, language: f.dataset.lang }) }), d = await r.json();
      if (!r.ok) bad(d.error);
      else {
        won = { prize: d.prize, code: d.code }; f.reset();
        if (d.again) reveal(g, true); // this person already played, so show the prize they have
        else {
          const play = g.querySelector('.gplay'), own = play.dataset.own; f.hidden = true; play.hidden = false; spot = -1;
          if (own) { const w = document.createElement('iframe'); w.title = g.querySelector('h2').textContent; w.setAttribute('sandbox', 'allow-scripts allow-modals allow-pointer-lock'); w.src = own; play.querySelector('.gframe').replaceChildren(w); }
          else play.querySelector('.spot').focus();
          play.scrollIntoView({ block: 'nearest' });
        }
      }
    } catch { bad('fail'); }
    b.disabled = false; b.textContent = words.start;
  });
  addEventListener('message', ev => { const w = document.querySelector('.gframe iframe'); if (w && ev.source === w.contentWindow && ev.data === 'game-finished') setTimeout(() => reveal(w.closest('.game'), true), 700); });
  document.addEventListener('click', ev => {
    const g = ev.target.closest('.game'); if (!g) return;
    if (ev.target.closest('[data-show]')) return reveal(g, true);
    if (ev.target.closest('[data-again]')) {
      won = null; spot = -1; keep(null); g.querySelectorAll('.spot').forEach(x => { x.disabled = false; x.classList.remove('found', 'empty'); }); const m = g.querySelector('.gmsg'); if (m) m.textContent = '';
      g.querySelector('.offer').hidden = true; g.querySelector('.gform').hidden = false; g.querySelector('.gform input').focus(); return;
    }
    const b = ev.target.closest('.spot'); if (!b || !won) return;
    const all = [...g.querySelectorAll('.spot')]; if (spot < 0) spot = Math.floor(Math.random() * all.length);
    b.disabled = true;
    if (all.indexOf(b) !== spot) { b.classList.add('empty'); g.querySelector('.gmsg').textContent = JSON.parse(g.querySelector('.gform').dataset.l).no; return; }
    b.classList.add('found'); all.forEach(x => { x.disabled = true; }); setTimeout(() => reveal(g, true), 900);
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
