/* Builds the filled-in Partner Merchant Agreement as a real PDF, in the browser.
   Needs jsPDF (jspdf.umd.min.js) and fonts.js. Nothing leaves the device. */
(function () {
  var TEAL = [27, 66, 66], INK = [34, 34, 34], MUT = [105, 105, 105], LINE = [160, 160, 160],
      FILL = [26, 52, 120], OK = [27, 110, 60], TINT = [234, 242, 241], BROWN = [147, 93, 40];
  var W = 630, H = 810, MX = 40, CW = W - 2 * MX, BOTTOM = H - 62;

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
    var jsPDF = window.jspdf.jsPDF;
    return loadImage('logo.png').then(function (logo) {
      var doc = new jsPDF({ unit: 'pt', format: [W, H], compress: true });
      var F = window.DAVICA_FONTS;
      [['light', 'Inter-Light.ttf', 'light'], ['reg', 'Inter-Regular.ttf', 'normal'], ['semi', 'Inter-SemiBold.ttf', 'bold']]
        .forEach(function (f) { doc.addFileToVFS(f[1], F[f[0]]); doc.addFont(f[1], 'Inter', f[2]); });

      var y = 0;
      function col(c) { doc.setTextColor(c[0], c[1], c[2]); }
      function fill(c) { doc.setFillColor(c[0], c[1], c[2]); }
      function draw(c) { doc.setDrawColor(c[0], c[1], c[2]); }
      function font(style, size, c) { doc.setFont('Inter', style); doc.setFontSize(size); col(c || INK); }
      function lines(t, w) { return doc.splitTextToSize(String(t || ''), w); }

      function pageDecor() {
        fill(TEAL); doc.rect(0, 0, 62, 62, 'F'); fill([255, 255, 255]); doc.circle(62, 62, 53, 'F');
        fill(TEAL); doc.circle(W, H, 54, 'F'); fill([255, 255, 255]); doc.circle(W + 5, H + 5, 44, 'F');
        font('light', 28, INK);
        doc.text('PARTNER MERCHANT', MX, 62, { charSpace: 0.6 });
        doc.text('AGREEMENT', MX, 94, { charSpace: 0.6 });
        font('normal', 7.5, INK);
        doc.text('“THE LITTLE BLUE BOOK OF AMAZING SAVINGS”', MX, 114, { charSpace: 2 });
        var lw = 104, lh = lw * logo.naturalHeight / logo.naturalWidth;
        doc.addImage(logo, 'PNG', W - MX - lw, 36, lw, lh);
        y = 142;
      }
      function newPage() { doc.addPage([W, H]); pageDecor(); }
      function need(h) { if (y + h > BOTTOM) newPage(); }

      function heading(t) {
        need(50); y += 10;
        doc.setFont('times', 'bold'); doc.setFontSize(13); col(TEAL); doc.text(t, MX, y);
        y += 20;
      }
      function para(t, o) {
        o = o || {}; var x = MX + (o.indent == null ? 8 : o.indent), w = CW - (x - MX);
        font(o.style || 'normal', o.size || 9, o.color || INK);
        var ls = lines(t, w), lh = (o.size || 9) * 1.55;
        need(ls.length * lh + 4);
        doc.text(ls, x, y, { lineHeightFactor: 1.55 });
        y += ls.length * lh + (o.after == null ? 7 : o.after);
      }
      function value(t, x, w, size) {
        font('normal', size || 10, FILL);
        var ls = lines(t, w - 4); doc.text(ls[0] || '', x + 2, y);
        return ls;
      }
      function field(label, val, x, w) {
        font('normal', 7.5, MUT); doc.text(label, x, y);
        y += 13; value(val, x, w);
        draw(LINE); doc.setLineWidth(0.6); doc.line(x, y + 4, x + w, y + 4);
      }

      function checkbox(x, yy, on, sz) {
        sz = sz || 11;
        draw(on ? TEAL : MUT); doc.setLineWidth(1);
        if (on) { fill(TEAL); doc.rect(x, yy, sz, sz, 'FD'); draw([255, 255, 255]); doc.setLineWidth(1.6);
          doc.line(x + sz * .22, yy + sz * .52, x + sz * .43, yy + sz * .74);
          doc.line(x + sz * .43, yy + sz * .74, x + sz * .80, yy + sz * .26); }
        else { fill([255, 255, 255]); doc.rect(x, yy, sz, sz, 'FD'); }
      }
      function mark(on, xr, yy) {
        font('bold', 7.5, on ? OK : MUT);
        doc.text(on ? 'SELECTED' : 'NOT SELECTED', xr, yy, { align: 'right', charSpace: 0.5 });
      }
      function serviceRow(k, included) {
        var on = !!d.sel[k], x = MX + 12, tw = CW - 12 - 110 - 24;
        var title = 'Service ' + k + ':';
        var ls = lines(SERVICES[k], tw - 70);
        var h = Math.max(24, ls.length * 12 + 8);
        need(h + 4);
        checkbox(x, y - 9, on);
        font('bold', 9, INK); doc.text(title, x + 20, y);
        font('normal', 9, INK); doc.text(ls, x + 20 + 52, y, { lineHeightFactor: 1.3 });
        mark(on, MX + CW - 12, y);
        y += h;
      }
      function panelStart() { return y; }

      pageDecor();

      // Business box
      var boxTop = y, bh = 236;
      draw(INK); doc.setLineWidth(0.7); doc.roundedRect(MX, boxTop, CW, bh, 9, 9, 'S');
      y = boxTop + 22; font('normal', 9, INK);
      doc.text('This Agreement is made between the Client below and DaVica Media & Publishing (\u201CAgency\u201D).', MX + 14, y);
      y += 24; var half = (CW - 28 - 18) / 2;
      field('Agreement date', d.date, MX + 14, 150);
      y += 26; field('Company name (\u201CClient\u201D)', d.company, MX + 14, CW - 28);
      y += 26; field('Business physical address (for location mapping)', d.address, MX + 14, CW - 28);
      y += 26; field('Contact person name & title', d.contact, MX + 14, CW - 28);
      y += 26; var yy0 = y;
      field('Email address', d.email, MX + 14, half);
      y = yy0; field('Phone number', d.phone, MX + 14 + half + 18, half);
      y = boxTop + bh + 10;

      heading('1. Agreement');
      d.clauses.s1.forEach(function (t) { para(t); });
      heading('2. Fees');
      d.clauses.s2.forEach(function (t) { para(t); });
      heading('3. Services Description');
      para(d.clauses.s31);
      // included box
      var incTop = y - 4, incH = 2 * 30 + 14;
      need(incH + 10); incTop = y - 4;
      fill(TINT); draw(TEAL); doc.setLineWidth(0.8); doc.roundedRect(MX, incTop, CW, incH, 8, 8, 'FD');
      y = incTop + 24;
      ['A', 'B'].forEach(function (k) {
        var on = !!d.sel[k], x = MX + 12;
        checkbox(x, y - 9, on);
        fill(TEAL); doc.roundedRect(x + 20, y - 8, 42, 11, 5, 5, 'F');
        font('bold', 5.5, [255, 255, 255]); doc.text('INCLUDED', x + 41, y - 0.5, { align: 'center', charSpace: 0.4 });
        font('bold', 9, INK); doc.text('Service ' + k + ':', x + 70, y);
        var ls = lines(SERVICES[k], CW - 12 - 70 - 60 - 110 - 8);
        font('normal', 9, INK); doc.text(ls, x + 70 + 48, y, { lineHeightFactor: 1.3 });
        mark(on, MX + CW - 12, y);
        y += 30;
      });
      y = incTop + incH + 16;
      need(250); para(d.clauses.s32, { after: 6 });
      var optTop = y - 4;
      need(4 * 26 + 120);
      optTop = y - 4;
      var rowsH = 4 * 26 + 6;
      draw(MUT); doc.setLineWidth(0.7); doc.roundedRect(MX, optTop, CW, rowsH + 56, 8, 8, 'S');
      y = optTop + 22;
      ['C', 'D', 'E', 'F'].forEach(function (k) { serviceRow(k); y += 2; });
      // social channels
      y += 0; font('bold', 8.5, INK); doc.text('Social media channels to set up (optional):', MX + 12, y);
      y += 14;
      var sx = MX + 12, sw = (CW - 24) / 3;
      [['soc_fb', 'Facebook Page'], ['soc_ig', 'Instagram Account'], ['soc_tt', 'TikTok Account']].forEach(function (s, i) {
        var on = !!d.sel[s[0]], x = sx + i * sw;
        checkbox(x, y - 9, on, 10);
        font('normal', 8.5, INK); doc.text(s[1], x + 15, y);
        font('bold', 6.5, on ? OK : MUT); doc.text(on ? 'SELECTED' : 'NOT SELECTED', x + 15, y + 10, { charSpace: 0.4 });
      });
      y = optTop + rowsH + 56 + 14;
      // additional services
      font('bold', 9, INK); need(50); doc.text('Additional services:', MX, y); y += 14;
      var add = lines(d.additional, CW - 8);
      for (var i = 0; i < Math.max(2, add.length); i++) {
        need(18); font('normal', 9.5, FILL); doc.text(add[i] || '', MX + 2, y);
        draw(LINE); doc.setLineWidth(0.5); doc.line(MX, y + 5, MX + CW, y + 5); y += 17;
      }
      y += 4;

      heading('4. Exclusivity'); d.clauses.s4.forEach(function (t) { para(t); });
      heading('5. Permission to Use Business Materials'); d.clauses.s5.forEach(function (t) { para(t); });
      heading('6. Term and termination'); d.clauses.s6.forEach(function (t) { para(t); });

      // offer and notes
      heading('Your offer and notes');
      [['Promotional offer the Client will honor in the book:', d.offer, 3], ['Additional notes or requests:', d.notes, 2]].forEach(function (f) {
        need(60); font('bold', 9, INK); doc.text(f[0], MX, y); y += 14;
        var ls = lines(f[1], CW - 8);
        for (var j = 0; j < Math.max(f[2], ls.length); j++) {
          need(18); font('normal', 9.5, FILL); doc.text(ls[j] || '', MX + 2, y);
          draw(LINE); doc.setLineWidth(0.5); doc.line(MX, y + 5, MX + CW, y + 5); y += 17;
        }
        y += 6;
      });

      // signatures
      need(190); y += 10;
      var sigW = CW - 150;
      font('normal', 8.5, INK); doc.text('Client – Authorized Representative Signature:', MX, y);
      doc.text('Date:', MX + sigW + 20, y);
      if (d.signature) { try { doc.addImage(d.signature, 'PNG', MX + 4, y + 4, 170, 170 * d.sigRatio); } catch (e) {} }
      y += 54; draw(TEAL); doc.setLineWidth(1);
      doc.line(MX, y, MX + sigW, y); doc.line(MX + sigW + 20, y, MX + CW, y);
      font('normal', 10, FILL); doc.text(d.sigDate || '', MX + sigW + 24, y - 4);
      y += 32;
      font('normal', 8.5, INK); doc.text('DaVica Media & Publishing – Authorized Representative Signature:', MX, y);
      doc.text('Date:', MX + sigW + 20, y);
      y += 38; draw(TEAL); doc.line(MX, y, MX + sigW, y); doc.line(MX + sigW + 20, y, MX + CW, y);

      var n = doc.getNumberOfPages();
      for (var p = 1; p <= n; p++) {
        doc.setPage(p); font('semi' === 'x' ? 'bold' : 'bold', 7.5, INK);
        doc.text('page ' + p + ' of ' + n, W / 2, H - 34, { align: 'center' });
      }
      return doc;
    });
  };
})();
