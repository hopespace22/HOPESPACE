/* HOPE SPACE — Hasil Pretest
   Membaca jawaban asli dari localStorage ('hopespace_pretest'); skor dihitung ulang dari jawaban (rumus tidak berubah). */
(function () {
  'use strict';
  var HR = window.HopeRuns;
  var RESULT_KEY = 'hopespace_pretest';
  var content = document.getElementById('resultContent');
  var empty = document.getElementById('resultEmpty');

  function load() { try { return JSON.parse(localStorage.getItem(RESULT_KEY)); } catch (e) { return null; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var data = load();
  if (!HR.valid(data)) { content.hidden = true; empty.hidden = false; return; }

  var answers = data.answers, sc = HR.scores(answers);

  // penanda pengisian ke-N
  var chip = document.getElementById('runChip');
  chip.textContent = 'Pengisian ke-' + HR.activeNumber(); chip.hidden = false;

  /* ---- skor total: cincin + bar ---- */
  document.getElementById('score-total').textContent = sc.total;
  document.getElementById('ringImg').setAttribute('aria-label', 'Skor total ' + sc.total + ' dari 48');
  var tb = document.getElementById('bar-total'); tb.parentNode.setAttribute('aria-valuenow', sc.total);
  var ring = document.getElementById('ringFill'), C = 2 * Math.PI * 52;
  var fills = [];
  fills.push(function () {
    ring.style.strokeDasharray = ((sc.total - 12) / 36 * C) + ' ' + C;
    tb.style.width = ((sc.total - 12) / 36 * 100) + '%';
  });

  /* ---- kartu aspek ---- */
  var box = document.getElementById('aspects');
  HR.ASPECTS.forEach(function (a) {
    var s = sc[a.id], pct = (s - 4) / 12 * 100;
    var card = el('article', 'hcard aspect-card');
    var items = '';
    var list = '<ul>';
    for (var n = a.from; n <= a.to; n++) {
      var v = answers[n - 1];
      items += '<div class="col"><span class="col__bar" data-h="' + (v / 4 * 100) + '"></span><span class="col__lab">No. ' + n + ' · ' + v + '</span></div>';
      list += '<li>' + n + '. ' + esc(HR.STATEMENTS[n - 1]) + '<b>Jawabanmu: ' + v + ' · ' + HR.OPTION_LABELS[v] + '</b></li>';
    }
    list += '</ul>';
    card.innerHTML =
      '<div class="aspect-card__top"><div class="icon"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + a.icon + '</svg></div>' +
      '<div class="aspect-card__num">' + s + '<small> / 16</small></div></div>' +
      '<h3>' + a.long + '</h3><span class="tag">' + a.sub + ' · Item ' + a.from + '–' + a.to + '</span>' +
      '<p class="aspect-card__desc">' + a.desc + '</p>' +
      '<div class="hbar"><div class="hbar__track" role="progressbar" aria-label="Skor ' + a.long + '" aria-valuemin="4" aria-valuemax="16" aria-valuenow="' + s + '"><span class="hbar__fill" data-w="' + pct + '"></span></div><div class="hbar__scale"><span>4</span><span>16</span></div></div>' +
      '<div class="cols" role="img" aria-label="Jawaban per pernyataan pada skala 1 sampai 4">' + items + '</div>' +
      '<p class="cols-cap">Tinggi kolom = jawabanmu pada skala 1–4.</p>' +
      '<details class="answers"><summary>Lihat jawaban per pernyataan</summary>' + list + '</details>';
    box.appendChild(card);
  });
  fills.push(function () {
    Array.prototype.forEach.call(box.querySelectorAll('[data-w]'), function (e) { e.style.width = e.getAttribute('data-w') + '%'; });
    Array.prototype.forEach.call(box.querySelectorAll('[data-h]'), function (e) { e.style.height = e.getAttribute('data-h') + '%'; });
  });

  /* ---- ringkasan deskriptif (tanpa kategori; hanya dari jawaban asli) ---- */
  var avg = sc.total / 12;
  var near = HR.OPTION_LABELS[Math.min(4, Math.max(1, Math.round(avg)))];
  var ids = HR.ASPECTS.map(function (a) { return a.id; });
  var max = Math.max.apply(null, ids.map(function (k) { return sc[k]; }));
  var min = Math.min.apply(null, ids.map(function (k) { return sc[k]; }));
  function names(v) { return HR.joinList(HR.ASPECTS.filter(function (a) { return sc[a.id] === v; }).map(function (a) { return a.long; })); }
  var n4 = answers.filter(function (v) { return v === 4; }).length;
  var n12 = answers.filter(function (v) { return v <= 2; }).length;

  var sum = document.getElementById('summary');
  var p1 = 'Total skormu adalah ' + sc.total + ' dari rentang 12–48. Rata-rata jawabanmu per pernyataan sekitar ' + HR.dec(avg) + ' pada skala 1–4, atau di sekitar &ldquo;' + near + '&rdquo;.';
  var p2 = max === min
    ? 'Skor ketiga aspek sama, yaitu ' + max + ' dari 16, jadi jawabanmu pada tujuan, jalur, dan dorongan terlihat sejajar.'
    : 'Skor paling besar ada pada ' + names(max) + ' (' + max + ' dari 16), sedangkan skor paling kecil ada pada ' + names(min) + ' (' + min + ' dari 16). Selisih ini hanya menunjukkan perbedaan jawabanmu antaraspek, bukan kelebihan atau kekurangan.';
  var p3 = 'Dari 12 pernyataan, ' + n4 + ' kamu jawab &ldquo;Pasti Benar&rdquo; dan ' + n12 + ' kamu jawab &ldquo;Pasti Salah&rdquo; atau &ldquo;Sebagian Besar Salah&rdquo;.';
  [p1, p2, p3].forEach(function (t) { sum.appendChild(el('p', null, t)); });
  sum.appendChild(el('p', 'soft', 'Skor ini akan menjadi titik awal. Setelah Modul 1 sampai 4 dan posttest, kamu bisa melihat bagaimana jawabanmu berubah di Hasil Akhir.'));

  empty.hidden = true; content.hidden = false;
  requestAnimationFrame(function () { requestAnimationFrame(function () { fills.forEach(function (f) { f(); }); }); });
})();
