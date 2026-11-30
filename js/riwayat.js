/* HOPE SPACE — Riwayat Pengisian
   Daftar dibaca dari 'hopespace_runs' (arsip jawaban asli peserta). Tidak ada data contoh. */
(function () {
  'use strict';
  var HR = window.HopeRuns;
  var $ = function (s) { return document.querySelector(s); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  HR.syncActive();                       // arsipkan pengisian aktif yang sudah lengkap (mis. data lama sebelum fitur ini)
  var runs = HR.all().slice().reverse(); // terbaru di atas
  var cur = (window.HopeUser && window.HopeUser.get()) || '';
  $('#whoChip').textContent = 'Peserta: ' + (cur || (runs[0] && runs[0].name) || '–');

  var list = $('#runs');
  runs.forEach(function (r) {
    var a = HR.scores(r.pre.answers), b = HR.scores(r.post.answers), d = b.total - a.total;
    var c = document.createElement('article');
    c.className = 'hcard run';
    c.innerHTML =
      '<div class="run__id"><h3>Pengisian ke-' + r.number + '</h3>' +
      '<p>' + HR.fmtDate(r.completedAt, true) + '</p>' +
      (r.name ? '<p>Peserta: ' + esc(r.name) + '</p>' : '') +
      '<span class="run__badge">' + esc(r.status || 'Selesai') + ' ✓</span></div>' +
      '<div class="run__nums">' +
        '<div class="run__n"><span>Pretest</span><strong>' + a.total + '</strong><em>dari 48</em></div>' +
        '<div class="run__n"><span>Posttest</span><strong>' + b.total + '</strong><em>dari 48</em></div>' +
        '<div class="run__n"><span>Perubahan</span><strong>' + HR.sign(d) + '</strong><em>poin</em></div>' +
      '</div>' +
      '<a class="btn btn--small" href="hasil-akhir.html?run=' + encodeURIComponent(r.id) + '" aria-label="Lihat detail pengisian ke-' + r.number + '">Lihat Detail</a>';
    list.appendChild(c);
  });
  $('#runsEmpty').hidden = runs.length > 0;

  // pengisian yang sedang berjalan (belum selesai) tidak masuk riwayat sampai Posttest selesai
  if (HR.hasActiveProgress()) {
    $('#progressText').textContent = 'Pengisian ke-' + HR.activeNumber() + ' sedang berjalan. Hasilnya masuk ke riwayat setelah kamu menyelesaikan Posttest.';
    $('#progressNotice').hidden = false;
  }

  // tombol isi ulang hanya bila pengisian aktif sudah lengkap (supaya progres yang sedang berjalan tidak terhapus)
  if (HR.activeComplete()) {
    var rb = $('#restartBtn'); rb.hidden = false;
    $('#dlgText').textContent = 'Hasil pengisian ke-' + HR.activeNumber() + ' sudah tersimpan di Riwayat Pengisian dan tidak akan dihapus.';
    HR.bindRestart(rb, $('#restartDlg'));
  }
})();
