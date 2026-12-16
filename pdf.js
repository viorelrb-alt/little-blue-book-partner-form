/* Builds the filled-in Partner Merchant Agreement as a real 2-page PDF, in the browser.
   Needs jsPDF (jspdf.umd.min.js) and fonts.js. Nothing leaves the device. */
(function () {
  window.DAVICA_PDF_VERSION = '20261216d';
  var TEAL = [27, 66, 66], INK = [34, 34, 34], MUT = [105, 105, 105], LINE = [160, 160, 160],
      FILL = [26, 52, 120], OK = [27, 110, 60], TINT = [234, 242, 241], WHITE = [255, 255, 255];
  var W = 630, H = 810, MX = 38, CW = W - 2 * MX, BOTTOM = H - 46;

  var SERVICES = {
    A: 'Printed page in book to be published, sold and distributed by Agency',
    B: 'Digital / social promotions (posts, tags, listings and mentions) on Agency social media',
    C: 'Google / Apple Business Profile Creation and Verification',
    D: 'Menu / Services List Integration',
    E: 'Google / Apple Maps Direct Navigation QR Code',
    F: 'Google Review Request QR Code'
  };

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src;
    });
  }

  window.DAVICA_BUILD_PDF = function (d) {
    return loadImage('logo.png?v=20261216d').then(function (logo) {
      var k = 1, doc;
      for (;;) {
        doc = build(d, logo, k);
        if (doc.getNumberOfPages() <= 2 || k <= 0.6) return doc;
        k = Math.round((k - 0.03) * 100) / 100;
      }
    });
  };

  function build(d, logo, K) {
    var jsPDF = window.jspdf.jsPDF;
    function S(n) { return n * K; }
    var doc = new jsPDF({ unit: 'pt', format: [W, H], compress: true });
    var F = window.DAVICA_FONTS;
    [['light', 'Inter-Light.ttf', 'light'], ['reg', 'Inter-Regular.ttf', 'normal'], ['semi', 'Inter-SemiBold.ttf', 'bold']]
      .forEach(function (f) { doc.addFileToVFS(f[1], F[f[0]]); doc.addFont(f[1], 'Inter', f[2]); });

    var y = 0;
    function col(c) { doc.setTextColor(c[0], c[1], c[2]); }
    function fill(c) { doc.setFillColor(c[0], c[1], c[2]); }
    function draw(c) { doc.setDrawColor(c[0], c[1], c[2]); }
    function font(style, size, c) { doc.setFont('Inter', style); doc.setFontSize(size); col(c || INK); }
    function lines(t, w, max) {
      var ls = doc.splitTextToSize(String(t || ''), w);
      if (max && ls.length > max) { ls = ls.slice(0, max); ls[max - 1] = ls[max - 1].replace(/\s*\S{0,3}$/, '') + '…'; }
      return ls;
    }

    function pageDecor() {
      fill(TEAL); doc.rect(0, 0, 54, 54, 'F'); fill(WHITE); doc.circle(54, 54, 46, 'F');
      fill(TEAL); doc.circle(W, H, 46, 'F'); fill(WHITE); doc.circle(W + 4, H + 4, 38, 'F');
      font('light', 23, INK);
      doc.text('PARTNER MERCHANT', MX, 50, { charSpace: 0.5 });
      doc.text('AGREEMENT', MX, 75, { charSpace: 0.5 });
      font('normal', 6.5, INK);
      doc.text('“THE LITTLE BLUE BOOK OF AMAZING SAVINGS”', MX, 91, { charSpace: 1.8 });
      var lw = 88, lh = lw * logo.naturalHeight / logo.naturalWidth;
      doc.addImage(logo, 'PNG', W - MX - lw, 28, lw, lh);
      y = 108;
    }
    function infoBox() {
      var top = y, bh = S(78), half = (CW - 24 - 16) / 2, x1 = MX + 12, x2 = MX + 12 + half + 16;
      draw(INK); doc.setLineWidth(0.7); doc.roundedRect(MX, top, CW, bh, 8, 8, 'S');
      y = top + S(17); var r1 = y;
      field('Company name (\u201CClient\u201D)', d.company, x1, half);
      y = r1; field('Contact person name & title', d.contact, x2, half);
      y = r1 + S(29); var r2 = y;
      field('Email address', d.email, x1, half);
      y = r2; field('Phone number', d.phone, x2, half);
      y = top + bh + S(8);
    }
    function newPage() { doc.addPage([W, H]); pageDecor(); if (doc.getNumberOfPages() === 2) infoBox(); }
    function need(h) { if (y + h > BOTTOM) newPage(); }

    function heading(t) {
      need(S(62)); y += S(6);
      doc.setFont('times', 'bold'); doc.setFontSize(11.5); col(TEAL); doc.text(t, MX, y);
      y += S(15);
    }
    function para(t, o) {
      o = o || {}; var x = MX + 6, w = CW - 6, sz = S(8.6);
      font('normal', sz, INK);
      var ls = lines(t, w), lh = sz * 1.45;
      need(ls.length * lh + 4);
      doc.text(ls, x, y, { lineHeightFactor: 1.45 });
      y += ls.length * lh + (o.after == null ? S(4) : o.after);
    }
    function field(label, val, x, w, maxLines) {
      font('normal', 6.8, MUT); doc.text(label, x, y);
      var sz = S(9.2); font('normal', sz, FILL);
      if (!(maxLines > 1)) { while (sz > 6.6 && doc.getTextWidth(String(val || '')) > w - 4) { sz -= 0.4; doc.setFontSize(sz); } }
      var ls = lines(val, w - 4, maxLines || 1);
      y += S(11.5); doc.text(ls, x + 2, y, { lineHeightFactor: 1.2 });
      y += (ls.length - 1) * sz * 1.2;
      draw(LINE); doc.setLineWidth(0.6); doc.line(x, y + 3.5, x + w, y + 3.5);
    }
    function ruled(text, minLines, maxLines) {
      var ls = lines(text, CW - 6, maxLines), n = Math.max(minLines, ls.length), lh = S(15);
      for (var i = 0; i < n; i++) {
        need(lh); font('normal', S(9), FILL); doc.text(ls[i] || '', MX + 2, y);
        draw(LINE); doc.setLineWidth(0.5); doc.line(MX, y + 4.5, MX + CW, y + 4.5); y += lh;
      }
    }
    function checkbox(x, yy, on, sz) {
      sz = sz || 10; doc.setLineWidth(1);
      if (on) {
        draw(TEAL); fill(TEAL); doc.rect(x, yy, sz, sz, 'FD'); draw(WHITE); doc.setLineWidth(1.5);
        doc.line(x + sz * .22, yy + sz * .52, x + sz * .43, yy + sz * .74);
        doc.line(x + sz * .43, yy + sz * .74, x + sz * .80, yy + sz * .26);
      } else { draw(MUT); fill(WHITE); doc.rect(x, yy, sz, sz, 'FD'); }
    }
    function mark(on, xr, yy) {
      font('bold', 7, on ? OK : MUT);
      doc.text(on ? 'SELECTED' : 'NOT SELECTED', xr, yy, { align: 'right', charSpace: 0.5 });
    }

    pageDecor();

    // Business box
    var bh = S(128) + 22, boxTop = y;
    draw(INK); doc.setLineWidth(0.7); doc.roundedRect(MX, boxTop, CW, bh, 8, 8, 'S');
    y = boxTop + S(17); font('normal', S(8.6), INK);
    doc.text('This Agreement is made between the Client below and DaVica Media & Publishing (“Agency”).', MX + 12, y);
    var half = (CW - 24 - 16) / 2, row = S(25);
    y += S(11); var r1 = y;
    field('Agreement date', d.date, MX + 12, half);
    y = r1; field('Company name (“Client”)', d.company, MX + 12 + half + 16, half);
    y += row - S(11) + S(2); field('Business physical address (for location mapping)', d.address, MX + 12, CW - 24, 2);
    y += row - S(11) + S(2); field('Contact person name & title', d.contact, MX + 12, CW - 24);
    y += row - S(11) + S(2); var r4 = y;
    field('Email address', d.email, MX + 12, half);
    y = r4; field('Phone number', d.phone, MX + 12 + half + 16, half);
    y = boxTop + bh + S(4);

    heading('1. Agreement');
    d.clauses.s1.forEach(function (t) { para(t); });
    heading('2. Fees');
    d.clauses.s2.forEach(function (t) { para(t); });
    heading('3. Services Description');
    para(d.clauses.s31, { after: S(5) });

    // included box
    var rh = S(25), incH = 2 * rh + 6;
    need(incH + 30);
    var incTop = y - 2;
    fill(TINT); draw(TEAL); doc.setLineWidth(0.8); doc.roundedRect(MX, incTop, CW, incH, 7, 7, 'FD');
    y = incTop + S(16);
    ['A', 'B'].forEach(function (key) {
      var on = !!d.sel[key], x = MX + 10;
      checkbox(x, y - 8, on);
      fill(TEAL); doc.roundedRect(x + 17, y - 7.5, 38, 10, 5, 5, 'F');
      font('bold', 5.2, WHITE); doc.text('INCLUDED', x + 36, y - 0.6, { align: 'center', charSpace: 0.4 });
      font('bold', 8.6, INK); doc.text('Service ' + key + ':', x + 62, y);
      font('normal', 8.6, INK);
      doc.text(lines(SERVICES[key], CW - 10 - 62 - 52 - 100), x + 62 + 50, y, { lineHeightFactor: 1.25 });
      mark(on, MX + CW - 10, y);
      y += rh;
    });
    y = incTop + incH + S(12);

    para(d.clauses.s32, { after: S(5) });

    // optional box
    var orh = S(21), socH = S(34), addH = S(58), optH = 4 * orh + socH + addH + 10;
    need(optH + 4);
    var optTop = y - 2;
    draw(MUT); doc.setLineWidth(0.7); doc.roundedRect(MX, optTop, CW, optH, 7, 7, 'S');
    y = optTop + S(15);
    ['C', 'D', 'E', 'F'].forEach(function (key) {
      var on = !!d.sel[key], x = MX + 10;
      checkbox(x, y - 8, on);
      font('bold', 8.6, INK); doc.text('Service ' + key + ':', x + 17, y);
      font('normal', 8.6, INK); doc.text(SERVICES[key], x + 17 + 50, y);
      mark(on, MX + CW - 10, y);
      y += orh;
    });
    font('bold', 8, INK); doc.text('Social media channels to set up (optional):', MX + 10, y - S(2));
    y += S(11);
    var sw = (CW - 20) / 3;
    [['soc_fb', 'Facebook Page'], ['soc_ig', 'Instagram Account'], ['soc_tt', 'TikTok Account']].forEach(function (s, i) {
      var on = !!d.sel[s[0]], x = MX + 10 + i * sw;
      checkbox(x, y - 8, on, 9);
      font('normal', 8.2, INK); doc.text(s[1], x + 14, y - 1);
      mark(on, x + sw - 14, y - 1);
    });
    y += S(20);
    font('bold', 8.6, INK); doc.text('Additional services:', MX + 10, y); y += S(12);
    (function () {
      var ls = lines(d.additional, CW - 26, 2), lh = S(14);
      for (var i = 0; i < 2; i++) {
        font('normal', S(9), FILL); doc.text(ls[i] || '', MX + 12, y);
        draw(LINE); doc.setLineWidth(0.5); doc.line(MX + 10, y + 4, MX + CW - 10, y + 4); y += lh;
      }
    })();
    y = optTop + optH + S(8);

    heading('4. Exclusivity'); d.clauses.s4.forEach(function (t) { para(t); });
    heading('5. Permission to Use Business Materials'); d.clauses.s5.forEach(function (t) { para(t); });
    heading('6. Term and termination'); d.clauses.s6.forEach(function (t) { para(t); });

    heading('Your offer and notes');
    font('bold', 8.6, INK); doc.text('Promotional offer the Client will honor in the book:', MX, y); y += S(12);
    ruled(d.offer, 2, 4); y += S(3);
    font('bold', 8.6, INK); doc.text('Additional notes or requests:', MX, y); y += S(12);
    ruled(d.notes, 1, 3);

    // signatures
    need(S(215)); y += S(8);
    var sigW = CW - 140;
    font('normal', 8.2, INK); doc.text('Client – Authorized Representative Signature:', MX, y);
    doc.text('Date:', MX + sigW + 18, y);
    var sigH = S(54);
    if (d.signature) {
      try { var sw2 = Math.min(210, sigH / d.sigRatio); doc.addImage(d.signature, 'PNG', MX + 4, y + 3, sw2, sw2 * d.sigRatio); } catch (e) {}
    }
    y += sigH + S(8); draw(TEAL); doc.setLineWidth(1);
    var dcx = (MX + sigW + 18 + MX + CW) / 2;
    doc.line(MX + sigW + 18, y, MX + CW, y);
    font('normal', 9.5, FILL); doc.text(d.sigDate || '', dcx, y - 4, { align: 'center' });
    y += S(24);
    font('normal', 8.2, INK); doc.text('DaVica Media & Publishing – Authorized Representative Signature:', MX, y);
    doc.text('Date:', MX + sigW + 18, y);
    if (d.dvSig) {
      try { var dw = Math.min(210, sigH / d.dvRatio); doc.addImage(d.dvSig, 'PNG', MX + 4, y + 3, dw, dw * d.dvRatio); } catch (e) {}
    }
    y += sigH + S(8); draw(TEAL);
    doc.line(MX + sigW + 18, y, MX + CW, y);
    font('normal', 9.5, FILL); doc.text(d.dvDate || '', dcx, y - 4, { align: 'center' });

    var n = doc.getNumberOfPages();
    for (var p = 1; p <= n; p++) {
      doc.setPage(p); font('bold', 7, INK);
      doc.text('page ' + p + ' of ' + n, W / 2, H - 26, { align: 'center' });
    }
    return doc;
  }
})();
