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
    { m: 1, id: 'a1', t: 'Apa itu Harapan?', check: 'a1' },
    { m: 1, id: 'a2', t: 'Menengok Masa Depanmu', check: 'a2' },
    { m: 1, id: 'a3', t: 'Hope Reflection Worksheet', f: ['h1', 'h2', 'h3', 'h4'] },
    { m: 2, id: 'b1', t: 'SMART Goals Worksheet', f: ['s1', 's2', 's3', 's4', 's5', 's6', 's7'] },
    { m: 2, id: 'b2', t: 'My Possible Pathways Worksheet', f: ['p1', 'p2', 'p3', 'p4'] },
    { m: 2, id: 'b3', t: 'Hambatan dan Cara Lain', f: ['p5', 'p6'] },
    { m: 3, id: 'c1', t: 'Kenali Kekuatan dan Potensimu', check: 'c1' },
    { m: 3, id: 'c2', t: 'My Strengths Worksheet', f: ['g1', 'g2', 'g3', 'g4', 'g5'] },
    { m: 3, id: 'c3', t: 'Positive Self-Talk Cards', f: ['c3'], cards: true },
    { m: 4, id: 'd1', t: 'Tiga Komponen, Satu Perjalanan', check: 'd1' },
    { m: 4, id: 'd2', t: 'My Hope Action Plan', f: ['d2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'] },
    { m: 4, id: 'd3', t: 'Hope Journey Tracker', f: ['t1', 't2', 't3', 't4', 't5', 't6'] },
    { m: 4, id: 'd4', t: 'Goal Review Worksheet', f: ['r1', 'r2', 'r3', 'r4'] }
  ];
  var WS = [
    { t: 'Hope Reflection Worksheet', m: 1, a: 'a3', fields: [['h1', 'Apa tujuan yang ingin aku capai?'], ['h2', 'Kenapa tujuan itu penting buatku?'], ['h3', 'Seperti apa gambaran masa depan yang aku inginkan?'], ['h4', 'Apa yang membuatku tertarik pada tujuan itu?']] },
    { t: 'SMART Goals Worksheet', m: 2, a: 'b1', fields: [['s1', 'Apa tujuan yang ingin aku capai?'], ['s2', 'Kenapa aku memilih tujuan ini?'], ['s3', 'S: Apa hal spesifik yang ingin kucapai?'], ['s4', 'M: Apa tanda bahwa tujuanku tercapai?'], ['s5', 'A: Kenapa tujuan ini realistis untukku?'], ['s6', 'R: Apa kaitannya dengan kebutuhan pribadiku?'], ['s7', 'T: Kapan target waktunya?']] },
    { t: 'My Possible Pathways Worksheet', m: 2, a: 'b2', fields: [['p1', 'Apa tujuan utamaku?'], ['p2', 'Apa langkah pertama yang bisa kulakukan?'], ['p3', 'Langkah berikutnya apa yang perlu kusiapkan?'], ['p4', 'Siapa atau apa yang bisa membantuku?'], ['p5', 'Hambatan apa yang mungkin muncul?'], ['p6', 'Kalau rencana awal belum berhasil, aku akan…']] },
    { t: 'My Strengths Worksheet', m: 3, a: 'c2', fields: [['g1', 'Pengalaman berhasil apa yang pernah kualami?'], ['g2', 'Kekuatan apa yang kupakai saat itu?'], ['g3', 'Apa yang membantuku berhasil?'], ['g4', 'Dukungan apa yang pernah kuterima?'], ['g5', 'Bagaimana kekuatan itu bisa membantuku mencapai tujuan berikutnya?']] },
    { t: 'My Hope Action Plan', m: 4, a: 'd2', fields: [['d2', 'Tujuan yang ingin kucapai'], ['d3', 'Langkah yang akan kulakukan'], ['d4', 'Kapan aku akan melakukannya?'], ['d5', 'Hambatan yang mungkin kuhadapi'], ['d6', 'Strategi alternatifku'], ['d7', 'Cara aku menjaga semangat'], ['d8', 'Langkah pertama yang akan kulakukan']] },
    { t: 'Positive Self-Talk Cards', m: 3, a: 'c3', cards: true, fields: [['c3', 'Pernyataan positifku sendiri']] },
    { t: 'Goal Review Worksheet', m: 4, a: 'd4', fields: [['r1', 'Langkah apa yang sudah kulakukan?'], ['r2', 'Hambatan apa yang kutemui?'], ['r3', 'Strategi apa yang perlu kusesuaikan?'], ['r4', 'Komitmenku untuk melanjutkan perjalanan ini']] }
  ];

  function cardCount() { var n = 0; for (var i = 0; i < CARDS.length; i++) if (S[3].checks['card:' + i]) n++; return n; }
  function actDone(a) {
    if (a.check) return !!S[a.m].checks[a.check];
    var ok = a.f.every(function (k) { return filled(a.m, k); });
    return a.cards ? ok && cardCount() > 0 : ok;
  }
  function wsCount(w) { var n = w.fields.filter(function (f) { return filled(w.m, f[0]); }).length, tot = w.fields.length; if (w.cards) { tot++; if (cardCount() > 0) n++; } return [n, tot]; }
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
      var ta = el('textarea'); ta.id = id; ta.rows = 3; ta.value = S[w.m].fields[f[0]] || '';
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
