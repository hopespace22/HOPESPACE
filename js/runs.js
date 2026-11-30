/* HOPE SPACE — Riwayat pengisian (tanpa backend).

   Struktur penyimpanan:
   - Kunci "aktif" (TIDAK diubah, dipakai Dashboard, modul, pretest, posttest):
       hopespace_pretest, hopespace_posttest, hopespace_modul1..4, hopespace_refleksi_akhir
       + draf hopespace_pretest_draft, hopespace_posttest_draft
   - hopespace_active_run : { id, startedAt }  → identitas pengisian yang sedang berjalan
   - hopespace_runs       : [ run, ... ]       → arsip pengisian yang sudah selesai
       run = { id, number, name, status, startedAt, completedAt,
               pre:  { answers[12], submittedAt },
               post: { answers[12], submittedAt },
               modules: { 1..4: state modul }, reflection: { r1, r2, r3 } }
   Skor TIDAK disimpan sebagai angka; selalu dihitung ulang dari jawaban asli (rumus tetap). */
(function () {
  'use strict';

  var K = {
    pre: 'hopespace_pretest', post: 'hopespace_posttest', refl: 'hopespace_refleksi_akhir',
    active: 'hopespace_active_run', runs: 'hopespace_runs'
  };
  var ACTIVE_KEYS = [
    'hopespace_pretest', 'hopespace_posttest', 'hopespace_pretest_draft', 'hopespace_posttest_draft',
    'hopespace_refleksi_akhir', 'hopespace_modul1', 'hopespace_modul2', 'hopespace_modul3', 'hopespace_modul4',
    'hopespace_active_run'
  ];

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function valid(d) {
    return !!d && Array.isArray(d.answers) && d.answers.length === 12 &&
      d.answers.every(function (v) { return Number.isInteger(v) && v >= 1 && v <= 4; });
  }
  function sum(a, f, t) { var s = 0; for (var i = f - 1; i < t; i++) s += a[i]; return s; }
  // rumus penilaian (tidak diubah): Goals 1–4, Pathways 5–8, Agency 9–12, Total 1–12
  function scores(a) { return { goals: sum(a, 1, 4), pathways: sum(a, 5, 8), agency: sum(a, 9, 12), total: sum(a, 1, 12) }; }

  function newId() { return 'run-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function allRuns() {
    var r = read(K.runs);
    if (!Array.isArray(r)) return [];
    return r.filter(function (x) { return x && x.id && valid(x.pre) && valid(x.post); })
      .sort(function (a, b) { return a.number - b.number; });
  }
  function maxNumber(list) { return list.reduce(function (m, x) { return Math.max(m, x.number || 0); }, 0); }

  function currentUserName() { return (window.HopeUser && window.HopeUser.get()) || ''; }

  function modulesSnapshot() {
    var m = {};
    for (var i = 1; i <= 4; i++) m[i] = read('hopespace_modul' + i) || {};
    return m;
  }


  /* Teks tampilan (salinan dari instrumen yang sama dengan pretest/posttest; instrumen tidak diubah) */
  var STATEMENTS = [
    'Saya mengetahui hal-hal yang ingin saya capai pada masa depan.',
    'Saya memiliki tujuan yang ingin dicapai setelah lulus SMA.',
    'Saya memiliki gambaran mengenai kehidupan yang ingin saya jalani pada masa depan.',
    'Saya mengetahui tujuan yang penting bagi diri saya.',
    'Saya dapat menentukan langkah-langkah untuk mencapai tujuan saya.',
    'Saya dapat memikirkan beberapa cara untuk mencapai tujuan saya.',
    'Saya memiliki rencana untuk mewujudkan tujuan masa depan saya.',
    'Saya dapat mencari cara lain ketika rencana saya mengalami hambatan.',
    'Saya yakin dapat mencapai tujuan yang telah saya tetapkan.',
    'Saya memiliki motivasi untuk mulai melakukan sesuatu demi masa depan saya.',
    'Saya tetap berusaha mencapai tujuan meskipun menghadapi kesulitan.',
    'Saya yakin dapat mempersiapkan diri untuk mencapai masa depan yang saya inginkan.'
  ];
  var OPTION_LABELS = { 1: 'Pasti Salah', 2: 'Sebagian Besar Salah', 3: 'Sebagian Besar Benar', 4: 'Pasti Benar' };
  var ASPECTS = [
    { id: 'goals', title: 'Goals', long: 'Goals', sub: 'Tujuan', from: 1, to: 4,
      desc: 'Seberapa jelas kamu mengetahui hal-hal yang ingin dicapai di masa depan.',
      icon: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2.5" fill="currentColor"/>' },
    { id: 'pathways', title: 'Pathways', long: 'Pathways Thinking', sub: 'Jalur', from: 5, to: 8,
      desc: 'Seberapa kamu dapat memikirkan langkah dan cara menuju tujuan, termasuk mencari cara lain saat ada hambatan.',
      icon: '<circle cx="12" cy="36" r="4"/><circle cx="36" cy="12" r="4"/><path d="M16 36h10a6 6 0 0 0 0-12h-4a6 6 0 0 1 0-12h10"/>' },
    { id: 'agency', title: 'Agency', long: 'Agency Thinking', sub: 'Dorongan', from: 9, to: 12,
      desc: 'Seberapa kamu merasa memiliki dorongan dan keyakinan untuk memulai serta bertahan mengejar tujuan.',
      icon: '<path d="M26 6 12 26h10l-2 16 16-22H26Z"/>' }
  ];
  function dec(n) { return (Math.round(n * 10) / 10).toString().replace('.', ','); }
  function joinList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; }

  var HR = window.HopeRuns = {
    STATEMENTS: STATEMENTS, OPTION_LABELS: OPTION_LABELS, ASPECTS: ASPECTS, dec: dec, joinList: joinList,
    activeId: function () { var a = read(K.active); return a && a.id ? a.id : null; },

    scores: scores,
    valid: valid,
    all: allRuns,
    get: function (id) { return allRuns().filter(function (x) { return x.id === id; })[0] || null; },

    /* Pengisian aktif sudah lengkap (pretest + posttest tersimpan)? */
    activeComplete: function () { return valid(read(K.pre)) && valid(read(K.post)); },

    /* Nomor pengisian yang sedang berjalan / terakhir dibuka */
    activeNumber: function () {
      var list = allRuns(), act = read(K.active);
      var hit = act && list.filter(function (x) { return x.id === act.id; })[0];
      return hit ? hit.number : maxNumber(list) + 1;
    },
    hasActiveProgress: function () {
      return !!(read(K.pre) || read(K.post) || read(K.pre + '_draft')) && !HR.activeComplete();
    },

    /* Simpan/perbarui arsip untuk pengisian aktif bila pretest & posttest sudah ada.
       Satu pengisian = satu arsip (ID sama → diperbarui, tidak menggandakan). */
    syncActive: function () {
      var pre = read(K.pre), post = read(K.post);
      if (!valid(pre) || !valid(post)) return null;
      var act = read(K.active);
      if (!act || !act.id) { act = { id: newId(), startedAt: pre.submittedAt || new Date().toISOString() }; write(K.active, act); }
      var list = allRuns(), idx = -1;
      list.forEach(function (x, i) { if (x.id === act.id) idx = i; });
      var prev = idx >= 0 ? list[idx] : null;
      var refl = read(K.refl);
      var run = {
        id: act.id,
        number: prev ? prev.number : maxNumber(list) + 1,
        name: prev && prev.name ? prev.name : currentUserName(),
        status: 'Selesai',
        startedAt: pre.submittedAt || act.startedAt,
        completedAt: post.submittedAt || new Date().toISOString(),
        pre: { answers: pre.answers.slice(), submittedAt: pre.submittedAt || null },
        post: { answers: post.answers.slice(), submittedAt: post.submittedAt || null },
        modules: modulesSnapshot(),
        reflection: refl ? { r1: refl.r1 || '', r2: refl.r2 || '', r3: refl.r3 || '' } : { r1: '', r2: '', r3: '' }
      };
      if (idx >= 0) list[idx] = run; else list.push(run);
      return write(K.runs, list) ? run : null;
    },

    /* Mulai pengisian baru: arsipkan dulu, lalu kosongkan HANYA data aktif. Arsip lama tidak disentuh. */
    restart: function () {
      var saved = HR.syncActive();
      if (!saved) return false;                       // tidak ada pengisian lengkap → tidak boleh mengosongkan apa pun
      var check = HR.get(saved.id);
      if (!check) return false;                       // pastikan arsip benar-benar tersimpan
      ACTIVE_KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } });
      return true;
    },


    /* Pasang tombol "Isi Kembali HOPE SPACE" + dialog konfirmasi. Mengarah ke Pretest setelah arsip tersimpan. */
    bindRestart: function (btn, dlg) {
      if (!btn) return;
      function go() {
        if (!HR.restart()) {
          var e = dlg && dlg.querySelector('.dlg__err');
          if (e) { e.hidden = false; e.textContent = 'Hasil pengisian ini belum bisa diarsipkan, jadi data tidak dihapus. Pastikan penyimpanan browser tidak diblokir, lalu coba lagi.'; }
          else alert('Hasil pengisian belum bisa diarsipkan. Data tidak dihapus.');
          return;
        }
        window.location.href = 'pretest.html';
      }
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (dlg && typeof dlg.showModal === 'function') { var er = dlg.querySelector('.dlg__err'); if (er) er.hidden = true; dlg.showModal(); }
        else if (window.confirm('Isi kembali HOPE SPACE dari Pretest? Hasil pengisian ini tetap tersimpan di Riwayat.')) go();
      });
      if (dlg) {
        var ok = dlg.querySelector('[data-confirm]'), no = dlg.querySelector('[data-cancel]');
        if (ok) ok.addEventListener('click', go);
        if (no) no.addEventListener('click', function () { dlg.close(); });
      }
    },

    /* Format tanggal Indonesia */
    fmtDate: function (iso, withTime) {
      var d = new Date(iso);
      if (!iso || isNaN(d.getTime())) return '–';
      var s = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      if (withTime) s += ', ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2);
      return s;
    },
    sign: function (d) { return d > 0 ? '+' + d : d < 0 ? '\u2212' + Math.abs(d) : '0'; }
  };
})();
