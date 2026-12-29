// Makes the application and service request PDFs. Runs in the browser, so nothing is sent anywhere.
(function () {
  const n = [1, 2, 3, 4, 5, 6];
  const FORMS = {
    application: { title: 'Rental application', groups: [
      ['Renter', [['First name', 'firstName'], ['Last name', 'lastName'], ['Cell phone', 'cell'], ['Email', 'email'], ['Birth date', 'birthDate'], ['Sex', 'sex'], ['Street address', 'street'], ['City', 'city'], ['State', 'state'], ['ZIP', 'zip']]],
      ['Employer and income', [['Employer or income source', 'employer'], ['Employer phone', 'employerPhone'], ['Job title', 'jobTitle'], ['Length of employment', 'employmentLength'], ['Take home pay', 'takeHomePay'], ['Pay day', 'payDay']]],
      ['Co-renter', [['First name', 'coFirstName'], ['Last name', 'coLastName']]],
      ['Personal references', { table: ['Name', 'Phone', 'Relationship'], rows: d => n.map(i => [d[`ref${i}Name`], d[`ref${i}Phone`], d[`ref${i}Relationship`]]).filter(r => r.some(Boolean)) }],
      ['Release of information', [['Renter agreed and is over 18', 'renterOver18'], ['Co-renter agreed and is over 18', 'coRenterOver18']]]] },
    'service request': { title: 'Service request', groups: [
      ['Customer', [['Name', 'name'], ['Phone', 'phone'], ['Email', 'email'], ['Best time to call', 'bestTime'], ['Street address', 'street'], ['City', 'city'], ['ZIP', 'zip']]],
      ['Problem', [['Item', 'item'], ['Type of problem', 'problem']]], ['What is happening', { text: 'details' }]] }
  };
  // The PDF font covers English and Spanish. Other letters fall back to their plain form.
  const PLAIN = { Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', ı: 'i', Œ: 'OE', œ: 'oe' };
  const safe = v => [...String(v ?? '').replace(/\r\n?/g, '\n')].map(ch => /[\n\x20-\x7e\xa0-\xff–—‘’“”•…€]/.test(ch) ? ch : PLAIN[ch] || (ch.normalize('NFKD').replace(/[^\x20-\x7e]/g, '') || '?')).join('');
  const library = () => window.jspdf ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/jspdf.umd.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });

  // items: saved entries. photosOf: gives the photos of an entry as data URLs.
  window.makePdf = async (kind, items, when, photosOf) => {
    await library();
    const form = FORMS[kind], doc = new jspdf.jsPDF({ unit: 'pt', format: 'letter' }), W = 612, H = 792, M = 48, wide = W - M * 2;
    let y = 0;
    const font = (size, style = 'normal', c = [22, 32, 43]) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...c); };
    const need = h => { if (y + h > H - 42) { doc.addPage(); y = 54; } };
    for (const [k, a] of items.entries()) {
      if (k) doc.addPage();
      const first = doc.getNumberOfPages(), d = a.data, who = safe(d.name || `${d.firstName} ${d.lastName}`);
      doc.setFillColor(27, 60, 109); doc.rect(0, 0, W, 74, 'F');
      font(17, 'bold', [255, 255, 255]); doc.text('PREMIER RENTAL-PURCHASE', M, 34); font(10, 'normal', [220, 228, 239]); doc.text('Texas City, TX  ·  5510 FM 1765  ·  409-908-9600', M, 53);
      y = 102; font(20, 'bold'); doc.text(form.title, M, y);
      y += 17; font(10, 'normal', [86, 99, 115]); doc.text(safe([`Received ${when(a)}`, d.language && `Filled out in ${d.language}`, a.status && `Status: ${a.status}`].filter(Boolean).join('  ·  ')), M, y); y += 14;
      for (const [title, body] of form.groups) {
        need(60); y += 13; font(12, 'bold', [27, 60, 109]); doc.text(title, M, y); y += 6; doc.setDrawColor(27, 60, 109); doc.setLineWidth(1); doc.line(M, y, W - M, y); y += 16;
        if (body.text) { font(11); for (const l of doc.splitTextToSize(safe(d[body.text]) || 'Not given', wide)) { need(16); font(11); doc.text(l, M, y); y += 15; } continue; }
        if (body.table) {
          const cols = [0, 0.42, 0.68], rows = body.rows(d); if (!rows.length) { font(11, 'normal', [120, 130, 142]); doc.text('None given', M, y); y += 16; continue; }
          font(9, 'normal', [86, 99, 115]); body.table.forEach((t, i) => doc.text(t, M + wide * cols[i], y)); y += 15;
          for (const r of rows) { font(11); const cells = r.map((v, i) => doc.splitTextToSize(safe(v) || '-', wide * ((cols[i + 1] ?? 1) - cols[i]) - 10)), h = Math.max(...cells.map(c => c.length)) * 13 + 2; need(h); font(11); cells.forEach((c, i) => doc.text(c, M + wide * cols[i], y)); y += h; }
          continue;
        }
        for (let i = 0; i < body.length; i += 2) {
          font(11, 'bold'); const pair = body.slice(i, i + 2).map(([l, key]) => [l, doc.splitTextToSize(safe(d[key]) || 'Not given', wide / 2 - 16), !d[key]]), h = Math.max(...pair.map(p => p[1].length)) * 13 + 16; need(h);
          pair.forEach(([l, v, blank], j) => { const x = M + j * wide / 2; font(9, 'normal', [86, 99, 115]); doc.text(l, x, y); font(11, blank ? 'normal' : 'bold', blank ? [120, 130, 142] : [22, 32, 43]); doc.text(v, x, y + 13); }); y += h;
        }
      }
      const pics = photosOf ? await photosOf(a) : [];
      for (const [i, p] of pics.entries()) { const q = doc.getImageProperties(p), s = Math.min(wide / q.width, 300 / q.height); need(q.height * s + 34); y += 18; font(9, 'normal', [86, 99, 115]); doc.text(`Photo ${i + 1}`, M, y); y += 8; doc.addImage(p, 'JPEG', M, y, q.width * s, q.height * s); y += q.height * s; }
      const last = doc.getNumberOfPages();
      for (let pg = first; pg <= last; pg++) { doc.setPage(pg); font(8, 'normal', [86, 99, 115]); doc.text(`${doc.splitTextToSize(who, 300)[0]}  ·  Contains personal information. Keep it private.`, M, H - 28); doc.text(`Page ${pg - first + 1} of ${last - first + 1}`, W - M, H - 28, { align: 'right' }); }
      doc.setPage(last);
    }
    doc.setProperties({ title: form.title, creator: 'Texas City page' });
    return doc.output('blob');
  };
})();
