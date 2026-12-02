/* HOPE SPACE — Worksheet & Progress Tracker. Membaca dan menulis localStorage yang sama dengan halaman modul. */
(function () {
  'use strict';
  if (window.HopeUser && !window.HopeUser.get()) { location.replace('welcome.html'); return; } // Dashboard: minta nama dulu
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PAGE = { 1: 'discover-your-hope.html', 2: 'set-goals-find-pathways.html', 3: 'build-your-agency.html', 4: 'my-hope-journey.html' };
  var MNAME = { 1: 'Discover Your Hope', 2: 'Set Your Goals and Find Your Pathways', 3: 'Build Your Agency', 4: 'My Hope Journey' };

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function load(i) { var s = read('hopespace_modul' + i) || {}; s.fields = s.fields || {}; s.checks = s.checks || {}; s.tabs = s.tabs || {}; s.done = !!s.done; return s; }
  var S = {};
  function reload() { for (var i = 1; i <= 4; i++) S[i] = load(i); }
  function save(i) { try { localStorage.setItem('hopespace_modul' + i, JSON.stringify(S[i])); return true; } catch (e) { return false; } }
  function filled(m, k) { return ((S[m].fields[k]) || '').trim().length > 0; }
  function hhmm() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); }

  /* Isi sesuai proposal (butir sama dengan halaman modul) */
  var CARDS = ['Saya dapat memulai dari langkah kecil.', 'Saya memiliki kemampuan yang dapat dikembangkan.', 'Kesulitan bukan berarti saya tidak bisa mencapai tujuan.', 'Saya dapat mencoba strategi lain ketika cara pertama belum berhasil.', 'Saya akan berusaha sesuai kemampuan dan rencana yang telah saya buat.'];
  var ACTS = [
    { m: 1, id: 'a1', t: 'Let’s Explore Your Hope! (Materi PPT)', check: 'a1' },
    { m: 1, id: 'a2', t: 'Remember the Three Components! (Infografis)', check: 'a2' },
    { m: 1, id: 'a3', t: 'Let’s Watch and Learn! (Video Edukasi)', check: 'a3' },
    { m: 1, id: 'a4', t: 'Hope Reflection Worksheet', f: ['h1', 'h2', 'h3', 'h4'] },
    { m: 2, id: 'b1', t: 'Materi PPT: Goals, Pathways, Problem-Solving', check: 'b1' },
    { m: 2, id: 'b2', t: 'Video Edukasi', check: 'b2' },
    { m: 2, id: 'b3', t: 'Infografis', check: 'b3' },
    { m: 2, id: 'b4', t: 'SMART Goals Worksheet', f: ['sm1', 'sm2', 'sm3', 'sm4', 'sm5', 'sm6', 'sm7'] },
    { m: 2, id: 'b5', t: 'Goal Pathway Map', f: ['pm1', 'pm2', 'pm3', 'pm4', 'pm5', 'pm6', 'pm7', 'pm8'] },
    { m: 2, id: 'b6', t: 'My Possible Pathways', f: ['pw1', 'pw2', 'pw3', 'pw4', 'pw5', 'pw6', 'pw7', 'pw8', 'pw9', 'pw10', 'pw11'] },
    { m: 2, id: 'b7', t: 'Problem-Solving Worksheet', f: ['ps1', 'ps2', 'ps3', 'ps4', 'ps5', 'ps6'] },
    { m: 2, id: 'b8', t: 'My Next Step', f: ['ns1', 'ns2', 'ns3', 'ns4', 'ns5'] },
    { m: 3, id: 'c1', t: 'Let’s Learn About Agency! (Materi PPT)', check: 'c1' },
    { m: 3, id: 'c2', t: 'Let’s Watch! (Video Edukasi)', check: 'c2' },
    { m: 3, id: 'c3', t: 'Remember This! (Infografis)', check: 'c3' },
    { m: 3, id: 'c4', t: 'My Strengths Worksheet', f: ['g1', 'g2', 'g3', 'g4', 'g5'] },
    { m: 3, id: 'c5', t: 'My Motivation Journal', f: ['j1', 'j2', 'j3', 'j4', 'j5', 'j6'] },
    { m: 3, id: 'c6', t: 'Positive Self-Talk Cards', f: ['c3'], cards: true },
    { m: 4, id: 'd1', t: 'Materi PPT: My Hope Journey', check: 'd1' },
    { m: 4, id: 'v1', t: 'Video Edukasi: Finding Your Way', check: 'v1' },
    { m: 4, id: 'i1', t: 'Infografis Pathways Thinking', check: 'i1' },
    { m: 4, id: 'd2', t: 'My Hope Action Plan', f: ['d2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'] },
    { m: 4, id: 'd3', t: 'Hope Journey Tracker', f: ['t1', 't2', 't3', 't4', 't5', 't6'] },
    { m: 4, id: 'd4', t: 'Goal Review Worksheet', f: ['r5', 'r1', 'r2', 'r6', 'r7', 'r8', 'r3'] },
    { m: 4, id: 'd5', t: 'Komitmen dan Langkah Pertama', f: ['r4'] }
  ];
  var WS = [
    { t: 'Hope Reflection Worksheet', m: 1, a: 'a4', fields: [['h1', 'Apa tujuan yang ingin saya capai?'], ['h2', 'Mengapa tujuan tersebut penting bagi saya?'], ['h3', 'Bagaimana gambaran masa depan yang saya inginkan?'], ['h4', 'Apa yang membuat saya tertarik untuk mencapai tujuan tersebut?']] },
    { t: 'SMART Goals Worksheet', m: 2, a: 'b4', fields: [['sm1', 'Keinginan awal saya'], ['sm2', 'S · Apa tepatnya tujuan yang ingin saya capai?'], ['sm3', 'M · Apa tanda atau indikator kemajuannya?'], ['sm4', 'A · Apa yang membuat tujuan ini realistis untuk saya?'], ['sm5', 'R · Mengapa tujuan ini penting bagi saya?'], ['sm6', 'T · Kapan saya mulai dan kapan ingin mencapainya?'], ['sm7', 'Rumusan tujuan SMART saya (satu kalimat)']] },
    { t: 'Goal Pathway Map', m: 2, a: 'b5', fields: [['pm1', 'My Goal: tujuan utama saya'], ['pm2', 'Pathway 1: strategi utama saya'], ['pm3', 'Pathway 1: Langkah 1, 2, 3'], ['pm4', 'Pathway 2: strategi alternatif saya'], ['pm5', 'Pathway 2: Langkah 1, 2, 3'], ['pm6', 'Hambatan yang mungkin muncul'], ['pm7', 'Dukungan / sumber daya'], ['pm8', 'Langkah pertama saya']] },
    { t: 'My Possible Pathways', m: 2, a: 'b6', fields: [['pw1', 'Tujuan saya'], ['pw2', 'Cara 1: langkah yang dapat saya lakukan'], ['pw3', 'Cara 1: seberapa mungkin saya lakukan?', ['Mudah', 'Sedang', 'Sulit']], ['pw4', 'Cara 2: langkah yang dapat saya lakukan'], ['pw5', 'Cara 2: seberapa mungkin saya lakukan?', ['Mudah', 'Sedang', 'Sulit']], ['pw6', 'Cara 3: langkah yang dapat saya lakukan'], ['pw7', 'Cara 3: seberapa mungkin saya lakukan?', ['Mudah', 'Sedang', 'Sulit']], ['pw8', 'Hambatan yang mungkin muncul'], ['pw9', 'Dukungan yang saya butuhkan'], ['pw10', 'Strategi yang akan saya coba lebih dulu', ['Cara 1', 'Cara 2', 'Cara 3']], ['pw11', 'Alasannya']] },
    { t: 'Problem-Solving Worksheet', m: 2, a: 'b7', opt: ['ps7'], fields: [['ps1', 'Masalah: apa permasalahan yang sedang atau mungkin saya hadapi?'], ['ps2', 'Tujuan: hasil apa yang ingin saya capai?'], ['ps3', 'Kebutuhan: informasi, alat, atau dukungan apa yang saya perlukan?'], ['ps4', 'Hambatan: apa yang mungkin menghalangi saya?'], ['ps5', 'Alternatif: apa saja pilihan penyelesaian yang bisa saya coba?'], ['ps6', 'Tindakan: strategi apa yang saya pilih, dan kapan saya mulai?'], ['ps7', 'Review (opsional, isi setelah mencoba)']] },
    { t: 'My Next Step', m: 2, a: 'b8', fields: [['ns1', 'Tujuan yang ingin saya capai'], ['ns2', 'Strategi pertama yang akan saya lakukan'], ['ns3', 'Hambatan yang mungkin muncul'], ['ns4', 'Alternatif cara untuk mengatasinya'], ['ns5', 'Langkah pertama dan kapan saya memulainya']] },
    { t: 'My Strengths Worksheet', m: 3, a: 'c4', fields: [['g1', 'Pengalaman keberhasilan yang pernah kamu alami'], ['g2', 'Kemampuan atau kekuatan yang kamu gunakan'], ['g3', 'Hal yang membantu keberhasilan tersebut'], ['g4', 'Dukungan yang pernah kamu terima'], ['g5', 'Bagaimana kekuatan tersebut dapat kamu gunakan untuk mencapai tujuan berikutnya?']] },
    { t: 'My Motivation Journal', m: 3, a: 'c5', fields: [['j1', 'My Goal: tujuan yang ingin aku capai'], ['j2', 'Why It Matters: mengapa tujuan ini penting bagiku?'], ['j3', 'My Strengths: kekuatan yang bisa aku andalkan'], ['j4', 'My Motivation: hal yang membuatku ingin terus berusaha'], ['j5', 'When Things Get Difficult: apa yang bisa kulakukan saat menghadapi kesulitan?'], ['j6', 'My Next Small Step: langkah kecil yang akan aku lakukan selanjutnya']] },
    { t: 'Positive Self-Talk Cards', m: 3, a: 'c6', cards: true, fields: [['c3', 'Pernyataan positifku sendiri']] },
    { t: 'My Hope Action Plan', m: 4, a: 'd2', opt: ['d9', 'd10', 'd11', 'd12', 'd13', 'd14'], fields: [['d2', 'A · Tujuan yang ingin dicapai (My Goal)'], ['d3', 'B · Langkah 1 yang akan dilakukan'], ['d4', 'B · Waktu pelaksanaan langkah 1'], ['d9', 'B · Langkah 2'], ['d10', 'B · Waktu pelaksanaan langkah 2'], ['d11', 'B · Langkah 3'], ['d12', 'B · Waktu pelaksanaan langkah 3'], ['d13', 'B · Langkah 4'], ['d14', 'B · Waktu pelaksanaan langkah 4'], ['d5', 'C · Hambatan yang mungkin dihadapi'], ['d6', 'C · Strategi alternatif jika rencana utama terhambat'], ['d7', 'D · Cara mempertahankan motivasi'], ['d8', 'D · Langkah pertama yang akan segera saya lakukan']] },
    { t: 'Hope Journey Tracker', m: 4, a: 'd3', opt: ['td1', 'td2', 'w2a', 'w2b', 'w2c', 'w2d', 'w2e', 'td3', 'w3a', 'w3b', 'w3c', 'w3d', 'w3e', 'td4', 'w4a', 'w4b', 'w4c', 'w4d', 'w4e'], fields: [['t1', 'Tujuan yang sedang diusahakan'], ['td1', 'Minggu 1 · periode / tanggal'], ['t2', 'Minggu 1 · langkah yang telah dilakukan'], ['t3', 'Minggu 1 · perkembangan yang sudah dicapai'], ['t4', 'Minggu 1 · hambatan yang ditemukan'], ['t5', 'Minggu 1 · alternatif tindakan yang akan dilakukan'], ['t6', 'Minggu 1 · rencana langkah berikutnya'], ['td2', 'Minggu 2 · periode / tanggal'], ['w2a', 'Minggu 2 · langkah yang telah dilakukan'], ['w2b', 'Minggu 2 · perkembangan yang sudah dicapai'], ['w2c', 'Minggu 2 · hambatan yang ditemukan'], ['w2d', 'Minggu 2 · alternatif tindakan yang akan dilakukan'], ['w2e', 'Minggu 2 · rencana langkah berikutnya'], ['td3', 'Minggu 3 · periode / tanggal'], ['w3a', 'Minggu 3 · langkah yang telah dilakukan'], ['w3b', 'Minggu 3 · perkembangan yang sudah dicapai'], ['w3c', 'Minggu 3 · hambatan yang ditemukan'], ['w3d', 'Minggu 3 · alternatif tindakan yang akan dilakukan'], ['w3e', 'Minggu 3 · rencana langkah berikutnya'], ['td4', 'Minggu 4 · periode / tanggal'], ['w4a', 'Minggu 4 · langkah yang telah dilakukan'], ['w4b', 'Minggu 4 · perkembangan yang sudah dicapai'], ['w4c', 'Minggu 4 · hambatan yang ditemukan'], ['w4d', 'Minggu 4 · alternatif tindakan yang akan dilakukan'], ['w4e', 'Minggu 4 · rencana langkah berikutnya']] },
    { t: 'Goal Review Worksheet', m: 4, a: 'd4', fields: [['r5', 'Gambaran perkembangan tujuanmu saat ini', ['Baru memulai langkah awal', 'Sudah berjalan setengah jalan', 'Hampir mencapai target tujuan', 'Tujuan sudah tercapai']], ['r1', 'Langkah atau strategi yang sudah berjalan dengan baik'], ['r2', 'Hambatan yang muncul selama menjalankan rencana'], ['r6', 'Cara atau alternatif tindakan untuk menghadapinya'], ['r7', 'Keyakinan dan dorongan usaha saat menghadapi kesulitan'], ['r8', 'Keputusan tindak lanjut', ['Melanjutkan strategi yang sudah berjalan karena efektif.', 'Memodifikasi langkah, jadwal, atau alternatif strategi karena ada hambatan.', 'Menyusun tujuan baru setelah tujuan sebelumnya tercapai.']], ['r3', 'Penyesuaian strategi spesifik yang akan dilakukan berikutnya']] },
    { t: 'Komitmen dan Langkah Pertama', m: 4, a: 'd5', fields: [['r4', 'Komitmenku untuk melanjutkan perjalanan ini']] }
  ];

  function cardCount() { var n = 0; for (var i = 0; i < CARDS.length; i++) if (S[3].checks['card:' + i]) n++; return n; }
  function actDone(a) {
    if (a.check) return !!S[a.m].checks[a.check];
    var ok = a.f.every(function (k) { return filled(a.m, k); });
    return a.cards ? ok && cardCount() > 0 : ok;
  }
  function wsCount(w) { var req = w.fields.filter(function (f) { return !(w.opt && w.opt.indexOf(f[0]) > -1); }), n = req.filter(function (f) { return filled(w.m, f[0]); }).length, tot = req.length; if (w.cards) { tot++; if (cardCount() > 0) n++; } return [n, tot]; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---- Bangun halaman sekali ---- */
  reload();
  var msum = $('#msum'), tracker = $('#tracker'), wslist = $('#wslist');
  var mCards = [], rows = [], wsEls = [];

  for (var m = 1; m <= 4; m++) {
    var mc = el('a', 'mcard', '<b>Modul ' + m + '</b><strong style="font-size:.9rem">' + MNAME[m] + '</strong><div class="mini"><i></i></div><span></span>');
    mc.href = PAGE[m]; mCards.push(mc); msum.appendChild(mc);
    tracker.appendChild(el('h3', null, 'Modul ' + m + ' · ' + MNAME[m]));
    var box = el('div', 'trk'); tracker.appendChild(box);
    ACTS.filter(function (a) { return a.m === m; }).forEach(function (a) {
      var r = el('div', 'trk__row', '<i class="trk__ico">○</i><div class="trk__txt">' + a.t + '<small></small></div><a href="' + PAGE[a.m] + '#' + a.id + 't">Buka</a>');
      box.appendChild(r); rows.push({ a: a, r: r });
    });
  }

  WS.forEach(function (w, idx) {
    var card = el('div', 'wsc');
    var head = el('button', 'wsc__head', '<span class="wsc__title">' + w.t + '<small>Modul ' + w.m + ' · ' + MNAME[w.m] + '</small></span><span class="status"></span><span class="wsc__chev" aria-hidden="true">▾</span>');
    head.type = 'button'; head.setAttribute('aria-expanded', 'false'); head.setAttribute('aria-controls', 'wsb' + idx);
    var body = el('div', 'wsc__body'); body.id = 'wsb' + idx; body.hidden = true;
    var status = el('span', 'ws__status'); status.setAttribute('role', 'status');

    if (w.cards) {
      var pc = el('div', 'pcards');
      CARDS.forEach(function (c, i) {
        var b = el('button', 'pcard', '<span class="pcard__mark" aria-hidden="true">♡</span>' + c);
        b.type = 'button';
        function paint() { var on = !!S[3].checks['card:' + i]; b.setAttribute('aria-pressed', on); $('.pcard__mark', b).textContent = on ? '♥' : '♡'; }
        paint(); b.__paint = paint;
        b.addEventListener('click', function () { S[3] = load(3); S[3].checks['card:' + i] = !S[3].checks['card:' + i]; flash(save(3)); paint(); update(); });
        pc.appendChild(b);
      });
      body.appendChild(pc);
    }
    w.fields.forEach(function (f) {
      var fd = el('div', 'field'), id = 'tw-' + f[0];
      fd.innerHTML = '<label for="' + id + '">' + f[1] + '</label>';
      var ta;
      if (f[2]) { ta = el('select'); ta.id = id; ta.appendChild(new Option('Pilih…', '')); f[2].forEach(function (o) { ta.appendChild(new Option(o, o)); }); }
      else { ta = el('textarea'); ta.rows = 3; ta.id = id; }
      ta.value = S[w.m].fields[f[0]] || '';
      var t;
      ta.addEventListener('input', function () {
        S[w.m] = load(w.m); S[w.m].fields[f[0]] = ta.value;
        status.textContent = 'Menyimpan…'; clearTimeout(t);
        t = setTimeout(function () { flash(save(w.m)); }, 350);
        update();
      });
      fd.appendChild(ta); body.appendChild(fd);
    });
    var foot = el('div', 'wsc__foot'); foot.appendChild(status);
    foot.appendChild(el('a', 'btn btn--small btn--ghost', '← Kembali ke Modul ' + w.m)); foot.lastChild.href = PAGE[w.m] + '#' + w.a + 't';
    body.appendChild(foot);

    function flash(ok) { status.textContent = ok ? 'Tersimpan pukul ' + hhmm() : 'Gagal menyimpan: penyimpanan browser tidak tersedia.'; status.classList.toggle('is-ok', ok); }
    head.addEventListener('click', function () {
      var open = head.getAttribute('aria-expanded') !== 'true';
      wsEls.forEach(function (x) { x.head.setAttribute('aria-expanded', 'false'); x.body.hidden = true; });
      head.setAttribute('aria-expanded', open); body.hidden = !open;
    });
    card.appendChild(head); card.appendChild(body); wslist.appendChild(card);
    wsEls.push({ w: w, card: card, head: head, body: body });
  });

  /* ---- Alur & langkah berikutnya ---- */
  function validAns(d) { return !!d && Array.isArray(d.answers) && d.answers.length === 12 && d.answers.every(function (v) { return Number.isInteger(v) && v >= 1 && v <= 4; }); }
  var FLOW = [
    { k: 'pre', t: 'Pretest', href: 'pretest.html', doneHref: 'hasil-pretest.html', next: 'Mulai dari Pretest' },
    { k: 'm1', t: 'Modul 1', href: PAGE[1], next: 'Lanjut ke Modul 1' },
    { k: 'm2', t: 'Modul 2', href: PAGE[2], next: 'Lanjut ke Modul 2' },
    { k: 'm3', t: 'Modul 3', href: PAGE[3], next: 'Lanjut ke Modul 3' },
    { k: 'm4', t: 'Modul 4', href: PAGE[4], next: 'Lanjut ke Modul 4' },
    { k: 'post', t: 'Posttest', href: 'posttest.html', next: 'Lanjut ke Posttest' },
    { k: 'fin', t: 'Hasil Akhir', href: 'hasil-akhir.html', next: 'Lihat Hasil Akhir' }
  ];
  var jbox = $('#journey');
  var jEls = FLOW.map(function (f, i) { var a = el('a', 'journey__step', '<i>' + (i + 1) + '</i>' + f.t); a.href = f.href; jbox.appendChild(a); return a; });
  function modDone(m) { return ACTS.filter(function (a) { return a.m === m; }).every(actDone) && S[m].done; }
  function updateFlow() {
    var st = { pre: validAns(read('hopespace_pretest')), post: validAns(read('hopespace_posttest')) };
    for (var m = 1; m <= 4; m++) st['m' + m] = modDone(m);
    st.fin = st.post;
    var cur = -1;
    for (var q = 0; q < 6 && cur < 0; q++) if (!st[FLOW[q].k]) cur = q;
    if (cur < 0) cur = 6;
    var postOpen = st.m1 && st.m2 && st.m3 && st.m4;
    FLOW.forEach(function (f, i) {
      var a = jEls[i], on = !!st[f.k] && f.k !== 'fin';
      a.classList.toggle('is-done', on); $('i', a).textContent = on ? '✓' : (i + 1);
      a.classList.toggle('is-current', i === cur);
      var locked = (f.k === 'post' && !postOpen) || (f.k === 'fin' && !st.post);
      a.classList.toggle('is-locked', locked);
      if (locked) a.removeAttribute('href'); else a.setAttribute('href', f.k === 'pre' && st.pre ? f.doneHref : f.href);
    });
    var nb = $('#nextStep'), f = FLOW[cur], href = f.href;
    if (f.k === 'post' && !postOpen) { f = FLOW[[1, 2, 3, 4].filter(function (m) { return !st['m' + m]; })[0]]; href = f.href; }
    nb.textContent = f.next; nb.setAttribute('href', href);
    if (st.post) { nb.textContent = 'Lihat Hasil Akhir'; nb.setAttribute('href', 'hasil-akhir.html'); }
  }

  /* ---- Perbarui tampilan dari data tersimpan ---- */
  function update() {
    updateFlow();
    var done = 0, perM = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0] }, any = false;
    rows.forEach(function (x) {
      var ok = actDone(x.a); if (ok) done++;
      perM[x.a.m][1]++; if (ok) perM[x.a.m][0]++;
      x.r.classList.toggle('is-done', ok);
      $('.trk__ico', x.r).textContent = ok ? '✓' : '○';
      $('small', x.r).textContent = ok ? 'Selesai' : 'Belum selesai';
    });
    for (var k in S) { if (Object.keys(S[k].fields).some(function (f) { return (S[k].fields[f] || '').trim(); }) || Object.keys(S[k].checks).some(function (c) { return S[k].checks[c]; })) any = true; }
    var total = ACTS.length, pct = Math.round(done / total * 100);
    $('#progText').textContent = 'Progres: ' + done + ' dari ' + total + ' aktivitas selesai';
    $('#progPct').textContent = pct + '%'; $('#progFill').style.width = pct + '%'; $('#progBar').setAttribute('aria-valuenow', pct);
    $('#overallStatus').textContent = done === total ? 'Semua aktivitas selesai ✓' : (done === 0 ? 'Belum dimulai' : 'Sedang berjalan');
    $('#emptyNote').hidden = any;
    mCards.forEach(function (c, i) {
      var m = i + 1, p = perM[m], isDone = S[m].done && p[0] === p[1];
      c.classList.toggle('is-done', isDone);
      $('.mini i', c).style.width = Math.round(p[0] / p[1] * 100) + '%';
      $('span', c).textContent = p[0] + '/' + p[1] + ' aktivitas' + (isDone ? ' · Modul selesai ✓' : '');
    });
    wsEls.forEach(function (x) {
      var c = wsCount(x.w), ok = c[0] === c[1];
      x.card.classList.toggle('is-done', ok);
      $('.status', x.head).textContent = ok ? 'Selesai ✓' : (c[0] === 0 ? 'Belum diisi' : c[0] + '/' + c[1] + ' terisi');
    });
    var mDone = [1, 2, 3, 4].filter(function (m) { return S[m].done; }).length;
    var all = done === total && mDone === 4, btn = $('#postBtn');
    btn.setAttribute('aria-disabled', !all);
    $('#postBox').classList.toggle('is-done', all);
    $('#postTitle').textContent = all ? 'Perjalananmu lengkap 🎉' : 'Lanjut ke Posttest';
    $('#postHint').textContent = all ? 'Kamu sudah menyelesaikan semua aktivitas. Saatnya mengisi posttest.' :
      (done < total ? 'Selesaikan ' + (total - done) + ' aktivitas lagi untuk membuka posttest.' : 'Tandai semua modul sebagai selesai di halaman modulnya untuk membuka posttest.');
  }
  $('#postBtn').addEventListener('click', function (e) { if (this.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

  /* Segarkan bila data berubah di tab lain */
  window.addEventListener('storage', function () { reload(); update(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { reload(); update(); } });
  update();
})();
