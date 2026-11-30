/* HOPE SPACE — Hasil Akhir
   Dua mode:
   - aktif   : hasil pengisian yang baru selesai (hasil-akhir.html); refleksi dapat diisi
   - riwayat : hasil pengisian lama (hasil-akhir.html?run=ID); hanya dibaca
   Semua skor dihitung ulang dari jawaban asli (rumus tidak berubah). Tidak ada data contoh. */
(function () {
  'use strict';
  var HR = window.HopeRuns;
  var REFL = 'hopespace_refleksi_akhir';
  var $ = function (s) { return document.querySelector(s); };
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MNAME = { 1: 'Discover Your Hope', 2: 'Set Your Goals and Find Your Pathways', 3: 'Build Your Agency', 4: 'My Hope Journey' };

  var rid = new URLSearchParams(location.search).get('run');
  var mode = rid && rid !== HR.activeId() ? 'riwayat' : 'aktif';
  var run = mode === 'riwayat' ? HR.get(rid) : HR.syncActive();
  var empty = $('#resultEmpty'), content = $('#resultContent');

  /* ---------- data belum ada ---------- */
  if (!run) {
    if (mode === 'riwayat') {
      $('#emptyTitle').textContent = 'Riwayat tidak ditemukan';
      $('#emptyMsg').textContent = 'Pengisian yang kamu cari tidak ada di browser ini. Buka Riwayat Pengisian untuk melihat daftar yang tersimpan.';
      $('#emptyBtn').textContent = 'Lihat Riwayat Pengisian'; $('#emptyBtn').setAttribute('href', 'riwayat.html');
    } else {
      var noPost = !HR.valid(load('hopespace_posttest'));
      $('#emptyMsg').textContent = noPost ? 'Kami belum menemukan jawaban posttest di browser ini. Selesaikan posttest dulu, ya.' : 'Kami belum menemukan jawaban pretest di browser ini, jadi perbandingan belum bisa ditampilkan.';
      $('#emptyBtn').textContent = noPost ? 'Kerjakan Posttest' : 'Kerjakan Pretest';
      $('#emptyBtn').setAttribute('href', noPost ? 'posttest.html' : 'pretest.html');
    }
    empty.hidden = false; content.hidden = true;
    return;
  }

  var pre = run.pre.answers, post = run.post.answers;
  var a = HR.scores(pre), b = HR.scores(post), sign = HR.sign;
  var name = run.name || (window.HopeUser && window.HopeUser.get()) || '';
  var fills = [];

  /* ---------- kepala halaman ---------- */
  $('#whoChip').textContent = 'Peserta: ' + (name || '–');
  var rc = $('#runChip'); rc.textContent = 'Pengisian ke-' + run.number; rc.hidden = false;
  var dc = $('#dateChip'); dc.textContent = 'Selesai ' + HR.fmtDate(run.completedAt); dc.hidden = false;
  if (mode === 'riwayat') {
    document.title = 'Hasil Pengisian ke-' + run.number + ' | HOPE SPACE';
    $('#leadText').textContent = 'Ini hasil pengisian ke-' + run.number + ' yang tersimpan di Riwayat Pengisian. Semua angka di bawah berasal dari jawabanmu pada saat itu.';
  }

  /* ---------- ringkasan tiga angka ---------- */
  $('#sum-pre').textContent = a.total;
  $('#sum-post').textContent = b.total;
  var dt = b.total - a.total;
  $('#sum-chg').textContent = sign(dt);
  $('#sum-chg-text').textContent = (dt > 0 ? 'Skor total naik ' + dt + ' poin.' : dt < 0 ? 'Skor total turun ' + Math.abs(dt) + ' poin.' : 'Skor total sama dengan pretest.') + ' Ini gambaran jawabanmu, bukan penilaian.';

  /* ---------- grafik batang vertikal: Pretest vs Posttest ---------- */
  var axis = '<div class="vchart__axis" aria-hidden="true">';
  [4, 8, 12, 16].forEach(function (t) { axis += '<span style="bottom:' + ((t - 4) / 12 * 100) + '%">' + t + '</span>'; });
  axis += '</div>';
  var groups = '', labels = '';
  HR.ASPECTS.forEach(function (as) {
    groups += '<div class="vgroup">' +
      '<div class="vbar"><span class="vbar__fill vbar__fill--pre" data-h="' + ((a[as.id] - 4) / 12 * 100) + '"><b class="vbar__v">' + a[as.id] + '</b></span></div>' +
      '<div class="vbar"><span class="vbar__fill vbar__fill--post" data-h="' + ((b[as.id] - 4) / 12 * 100) + '"><b class="vbar__v">' + b[as.id] + '</b></span></div></div>';
    labels += '<div>' + as.long + '<small>Item ' + as.from + '–' + as.to + '</small></div>';
  });
  var vc = $('#vchart');
  vc.innerHTML = axis + '<div class="vchart__plot"><div class="vchart__groups">' + groups + '</div></div><div class="vchart__labels">' + labels + '</div>';
  vc.setAttribute('aria-label', 'Grafik batang pretest dan posttest. ' + HR.ASPECTS.map(function (as) { return as.long + ': ' + a[as.id] + ' lalu ' + b[as.id]; }).join('; ') + '. Rentang skor 4 sampai 16.');
  fills.push(function () { Array.prototype.forEach.call(vc.querySelectorAll('[data-h]'), function (e) { e.style.height = e.getAttribute('data-h') + '%'; }); });

  /* ---------- bar total (12–48) ---------- */
  function hrow(label, cls, v) {
    return '<div class="hrow"><span>' + label + '</span><div class="hbar__track" role="progressbar" aria-label="' + label + ' skor total" aria-valuemin="12" aria-valuemax="48" aria-valuenow="' + v + '"><span class="hbar__fill hbar__fill--' + cls + '" data-w="' + ((v - 12) / 36 * 100) + '"></span></div><b>' + v + '</b></div>';
  }
  var tp = $('#totalPair');
  tp.innerHTML = '<h3>Skor total<small>Rentang 12–48</small></h3>' + hrow('Pretest', 'pre', a.total) + hrow('Posttest', 'post', b.total) +
    '<div class="delta">Selisih: ' + sign(dt) + ' poin</div>';
  fills.push(function () { Array.prototype.forEach.call(tp.querySelectorAll('[data-w]'), function (e) { e.style.width = e.getAttribute('data-w') + '%'; }); });

  /* ---------- penjelasan per aspek (dari skor sebenarnya) ---------- */
  var PROMPT = {
    goals: 'Coba ingat: apakah gambaran tujuan masa depanmu terasa lebih jelas, tetap sama, atau berubah arah?',
    pathways: 'Coba ingat: langkah atau cara apa yang sekarang kamu pikirkan, dibanding sebelum mengikuti modul?',
    agency: 'Coba ingat: apa yang membuatmu merasa siap, atau masih ragu, untuk memulai langkah berikutnya?'
  };
  var ex = $('#explain');
  HR.ASPECTS.forEach(function (as) {
    var d = b[as.id] - a[as.id], up = 0, same = 0, down = 0;
    for (var n = as.from; n <= as.to; n++) { var x = post[n - 1] - pre[n - 1]; if (x > 0) up++; else if (x < 0) down++; else same++; }
    var main = d > 0 ? 'Skor ' + as.long + ' naik ' + d + ' poin, dari ' + a[as.id] + ' pada pretest menjadi ' + b[as.id] + ' pada posttest.'
      : d < 0 ? 'Skor ' + as.long + ' turun ' + Math.abs(d) + ' poin, dari ' + a[as.id] + ' pada pretest menjadi ' + b[as.id] + ' pada posttest.'
      : 'Skor ' + as.long + ' sama pada kedua waktu, yaitu ' + a[as.id] + '.';
    var parts = [];
    if (up) parts.push(up + ' pernyataan dijawab lebih besar');
    if (same) parts.push(same + ' sama');
    if (down) parts.push(down + ' dijawab lebih kecil');
    var detail = 'Dari 4 pernyataan, ' + parts.join(', ') + ' dibanding pretest.';
    var c = el('article', 'hcard ex');
    c.innerHTML = '<h3>' + as.long + '</h3><div class="ex__move">' + a[as.id] + ' → ' + b[as.id] + ' <small>dari 16</small></div>' +
      '<span class="delta">' + sign(d) + ' poin</span><p class="main">' + main + '</p><p>' + detail + '</p><p>' + PROMPT[as.id] + '</p>';
    ex.appendChild(c);
  });

  /* ---------- perjalanan peserta ---------- */
  var mods = run.modules || {};
  var doneCount = 0, filled = 0, cards = 0;
  var steps = $('#steps');
  steps.appendChild(el('li', null, 'Pretest<small>' + HR.fmtDate(run.pre.submittedAt || run.startedAt, true) + ' · skor ' + a.total + '</small>'));
  for (var m = 1; m <= 4; m++) {
    var st = mods[m] || {}, f = st.fields || {}, ch = st.checks || {};
    if (st.done) doneCount++;
    Object.keys(f).forEach(function (k) { if (String(f[k] || '').trim()) filled++; });
    Object.keys(ch).forEach(function (k) { if (k.indexOf('card:') === 0 && ch[k]) cards++; });
    steps.appendChild(el('li', null, 'Modul ' + m + ' · ' + MNAME[m] + '<small>' + (st.done ? 'Ditandai selesai' : 'Belum ditandai selesai') + '</small>'));
  }
  steps.appendChild(el('li', null, 'Posttest<small>' + HR.fmtDate(run.post.submittedAt || run.completedAt, true) + ' · skor ' + b.total + '</small>'));

  var stats = $('#stats');
  function stat(n, t) { stats.appendChild(el('div', 'stat', '<strong>' + n + '</strong><span>' + t + '</span>')); }
  stat(doneCount + ' / 4', 'modul ditandai selesai');
  stat(filled, 'isian worksheet terisi');
  stat(cards, 'kartu pernyataan positif dipilih');
  var t0 = new Date(run.pre.submittedAt || run.startedAt), t1 = new Date(run.post.submittedAt || run.completedAt);
  if (!isNaN(t0) && !isNaN(t1)) {
    var days = Math.round((new Date(t1.getFullYear(), t1.getMonth(), t1.getDate()) - new Date(t0.getFullYear(), t0.getMonth(), t0.getDate())) / 86400000) + 1;
    stat(Math.max(1, days), 'hari dari pretest sampai posttest');
  }

  /* ---------- refleksi ---------- */
  var QS = [['r1', 'Apa hal baru yang kamu pelajari tentang dirimu?'], ['r2', 'Apakah ada perubahan dalam cara kamu melihat tujuan masa depan?'], ['r3', 'Langkah apa yang ingin kamu lakukan setelah menyelesaikan HOPE SPACE?']];
  var rf = $('#reflFields');
  if (mode === 'riwayat') {
    $('#reflSub').textContent = 'Catatan refleksi yang kamu tulis pada pengisian ini.';
    $('#reflBar').hidden = true;
    QS.forEach(function (q) {
      var t = (run.reflection && run.reflection[q[0]]) || '';
      rf.appendChild(el('div', 'field', '<div class="q">' + q[1] + '</div><div class="ans' + (t.trim() ? '' : ' is-blank') + '">' + (t.trim() ? esc(t) : 'Tidak ada catatan pada pengisian ini.') + '</div>'));
    });
  } else {
    var saved = load(REFL) || {}, status = $('#reflStatus'), timer;
    QS.forEach(function (q) {
      var fd = el('div', 'field', '<label for="' + q[0] + '">' + q[1] + '</label>');
      var ta = el('textarea'); ta.id = q[0]; ta.rows = 3; ta.placeholder = 'Tulis di sini…'; ta.value = saved[q[0]] || '';
      ta.addEventListener('input', function () { status.textContent = 'Menyimpan…'; clearTimeout(timer); timer = setTimeout(persist, 400); });
      fd.appendChild(ta); rf.appendChild(fd);
    });
    var hhmm = function () { var d = new Date(); return ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); };
    var persist = function () {
      var o = { updatedAt: new Date().toISOString() };
      QS.forEach(function (q) { o[q[0]] = document.getElementById(q[0]).value; });
      try { localStorage.setItem(REFL, JSON.stringify(o)); var rr = HR.syncActive(); if (window.HopeSync) window.HopeSync.resendIfSent(rr); status.textContent = 'Tersimpan pukul ' + hhmm(); status.classList.add('is-ok'); }
      catch (e) { status.textContent = 'Gagal menyimpan: penyimpanan browser tidak tersedia.'; status.classList.remove('is-ok'); }
    };
    $('#reflSave').addEventListener('click', function () { clearTimeout(timer); persist(); });
  }
  $('#reflForm').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- penutup & tombol navigasi ---------- */
  var act = $('#finActions');
  function link(cls, href, text) { var x = el('a', 'btn ' + cls, text); x.setAttribute('href', href); act.appendChild(x); return x; }
  if (mode === 'aktif') {
    $('#closeTitle').textContent = name ? 'Terima kasih, ' + name + ', sudah menyelesaikan HOPE SPACE' : 'Terima kasih sudah menyelesaikan HOPE SPACE';
    link('', 'worksheet-tracker.html', 'Kembali ke Dashboard');
    link('btn--ghost', 'riwayat.html', 'Lihat Riwayat Pengisian');
    var rb = el('button', 'btn btn--ghost', 'Isi Kembali HOPE SPACE'); rb.type = 'button'; rb.id = 'restartBtn'; act.appendChild(rb);
    $('#dlgText').textContent = 'Hasil pengisian ke-' + run.number + ' sudah tersimpan di Riwayat Pengisian dan tidak akan dihapus.';
    HR.bindRestart(rb, $('#restartDlg'));
  } else {
    $('#closeTitle').textContent = 'Hasil pengisian ke-' + run.number;
    $('#closeText').textContent = 'Hasil ini tersimpan di Riwayat Pengisian dan tidak berubah meskipun kamu mengisi ulang HOPE SPACE.';
    link('', 'riwayat.html', 'Kembali ke Riwayat');
    link('btn--ghost', 'worksheet-tracker.html', 'Kembali ke Dashboard');
  }

  /* ---------- kirim ke Google Sheets (opsional, atas persetujuan) ---------- */
  var S = window.HopeSync, sc2 = $('#syncCard');
  if (S && S.enabled()) {
    sc2.hidden = false;
    var cb = $('#syncConsent'), sb = $('#syncBtn'), ss = $('#syncStatus');
    var showSent = function () {
      var st = S.status(run.id);
      if (st && st.sentAt) {
        $('#syncCheckWrap').hidden = true; sb.disabled = false; sb.textContent = 'Kirim Ulang';
        ss.textContent = 'Terkirim pada ' + HR.fmtDate(st.sentAt, true) + '.'; ss.className = 'ws__status is-ok';
      }
    };
    showSent();
    cb.addEventListener('change', function () { sb.disabled = !cb.checked; });
    sb.addEventListener('click', function () {
      var fresh = mode === 'aktif' ? (HR.syncActive() || run) : run;
      sb.disabled = true; ss.className = 'ws__status'; ss.textContent = 'Mengirim…';
      S.send(fresh, cb.checked).then(showSent)
        .catch(function (e) { sb.disabled = !(cb.checked || S.status(run.id)); ss.className = 'ws__status'; ss.textContent = e && e.message === 'consent' ? 'Centang persetujuan dulu, ya.' : 'Gagal mengirim. Periksa koneksi internet lalu coba lagi.'; });
    });
  }

  empty.hidden = true; content.hidden = false;
  requestAnimationFrame(function () { requestAnimationFrame(function () { fills.forEach(function (f) { f(); }); }); });
})();
