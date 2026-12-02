/* HOPE SPACE — Pilihan "Lanjutkan progres" atau "Mulai dari awal".
   Muncul sekali per sesi browser di Beranda / Dashboard bila peserta punya isian tersimpan.
   Data hanya dihapus setelah konfirmasi. Arsip Riwayat dan nama peserta tidak disentuh. */
(function () {
  'use strict';
  var SEEN = 'hopespace_resume_seen';
  var PAGE = { 1: 'discover-your-hope.html', 2: 'set-goals-find-pathways.html', 3: 'build-your-agency.html', 4: 'my-hope-journey.html' };
  var ACTIVE_KEYS = ['hopespace_pretest', 'hopespace_posttest', 'hopespace_pretest_draft', 'hopespace_posttest_draft',
    'hopespace_refleksi_akhir', 'hopespace_modul1', 'hopespace_modul2', 'hopespace_modul3', 'hopespace_modul4', 'hopespace_active_run'];

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function validAns(d) { return !!d && Array.isArray(d.answers) && d.answers.length === 12 && d.answers.every(function (v) { return Number.isInteger(v) && v >= 1 && v <= 4; }); }
  function modState(i) {
    var s = read('hopespace_modul' + i);
    if (!s) return 'new';
    if (s.done) return 'done';
    var f = s.fields || {}, c = s.checks || {};
    var any = Object.keys(f).some(function (k) { return String(f[k] || '').trim(); }) || Object.keys(c).some(function (k) { return c[k]; });
    return any ? 'part' : 'new';
  }
  function snapshot() {
    var st = { pre: validAns(read('hopespace_pretest')), preDraft: !!read('hopespace_pretest_draft'), post: validAns(read('hopespace_posttest')), m: {} };
    for (var i = 1; i <= 4; i++) st.m[i] = modState(i);
    st.any = st.pre || st.preDraft || st.post || !!read('hopespace_posttest_draft') || [1, 2, 3, 4].some(function (i) { return st.m[i] !== 'new'; });
    return st;
  }
  function nextStep(st) {
    if (st.post) return { href: 'hasil-akhir.html', text: 'Lihat Hasil Akhir' };
    if (!st.pre) return { href: 'pretest.html', text: st.preDraft ? 'Lanjutkan Pretest' : 'Mulai dari Pretest' };
    for (var i = 1; i <= 4; i++) if (st.m[i] !== 'done') return { href: PAGE[i], text: 'Lanjut ke Modul ' + i };
    return { href: 'posttest.html', text: 'Lanjut ke Posttest' };
  }

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function chip(label, state) {
    var t = state === 'done' ? 'Selesai ✓' : state === 'part' ? 'Sedang dikerjakan' : 'Belum dimulai';
    return '<li class="rsm__' + state + '"><span>' + label + '</span><b>' + t + '</b></li>';
  }

  var dlg, st, nxt;
  function build() {
    st = snapshot(); nxt = nextStep(st);
    var name = (window.HopeUser && window.HopeUser.get()) || '';
    var complete = st.post;
    dlg = el('dialog', 'rsm'); dlg.setAttribute('aria-labelledby', 'rsmT');
    var items = chip('Pretest', st.pre ? 'done' : (st.preDraft ? 'part' : 'new'));
    for (var i = 1; i <= 4; i++) items += chip('Modul ' + i, st.m[i]);
    items += chip('Posttest', st.post ? 'done' : 'new');
    dlg.innerHTML =
      '<div class="rsm__view" data-view="ask">' +
      '<h2 id="rsmT">' + (name ? 'Selamat datang kembali, ' + name.replace(/[<>&]/g, '') + '!' : 'Selamat datang kembali!') + '</h2>' +
      '<p>' + (complete ? 'Kamu sudah menyelesaikan seluruh perjalanan HOPE SPACE. Mau melihat hasilmu, atau mengisi dari awal lagi?' : 'Perjalananmu sebelumnya masih tersimpan di browser ini. Mau lanjut dari bagian terakhir, atau mulai dari awal?') + '</p>' +
      '<ul class="rsm__list">' + items + '</ul>' +
      '<div class="rsm__actions"><a class="btn" href="' + nxt.href + '" data-continue>' + (complete ? 'Lihat Hasil Akhir' : nxt.text) + '</a>' +
      '<button type="button" class="btn btn--ghost" data-ask-restart>Mulai dari awal</button></div>' +
      '<button type="button" class="rsm__later" data-later>Nanti saja</button></div>' +
      '<div class="rsm__view" data-view="sure" hidden>' +
      '<h2>Yakin mulai dari awal?</h2>' +
      '<p>' + (complete ? 'Hasil pengisian ini sudah tersimpan di Riwayat Pengisian dan tidak akan dihapus. Pengisian baru dimulai dari Pretest.' : 'Jawaban dan progres yang belum selesai akan <strong>dihapus permanen</strong> dari browser ini dan tidak bisa dikembalikan. Namamu tetap tersimpan.') + '</p>' +
      '<p class="rsm__err" role="alert" hidden></p>' +
      '<div class="rsm__actions"><button type="button" class="btn btn--ghost" data-back>Kembali</button>' +
      '<button type="button" class="btn" data-confirm>Ya, mulai dari awal</button></div></div>';
    document.body.appendChild(dlg);

    function view(v) { Array.prototype.forEach.call(dlg.querySelectorAll('.rsm__view'), function (x) { x.hidden = x.getAttribute('data-view') !== v; }); }
    function mark() { try { sessionStorage.setItem(SEEN, '1'); } catch (e) { /* abaikan */ } }
    dlg.querySelector('[data-continue]').addEventListener('click', mark);
    dlg.querySelector('[data-later]').addEventListener('click', function () { mark(); dlg.close(); });
    dlg.addEventListener('cancel', mark);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { mark(); dlg.close(); } });
    dlg.querySelector('[data-ask-restart]').addEventListener('click', function () { view('sure'); dlg.querySelector('[data-confirm]').focus(); });
    dlg.querySelector('[data-back]').addEventListener('click', function () { view('ask'); });
    dlg.querySelector('[data-confirm]').addEventListener('click', function () {
      var err = dlg.querySelector('.rsm__err'); err.hidden = true;
      var ok;
      if (complete && window.HopeRuns) ok = window.HopeRuns.restart();      // arsipkan dulu, baru kosongkan data aktif
      else if (complete) ok = false;
      else { try { ACTIVE_KEYS.forEach(function (k) { localStorage.removeItem(k); }); ok = true; } catch (e) { ok = false; } }
      if (!ok) { err.hidden = false; err.textContent = 'Belum berhasil. Data tidak dihapus. Pastikan penyimpanan browser tidak diblokir, lalu coba lagi.'; return; }
      mark(); location.href = 'pretest.html';
    });
  }

  function open() {
    if (!dlg) build();
    if (typeof dlg.showModal === 'function') { Array.prototype.forEach.call(dlg.querySelectorAll('.rsm__view'), function (x) { x.hidden = x.getAttribute('data-view') !== 'ask'; }); dlg.showModal(); dlg.querySelector('[data-continue]').focus(); }
  }
  window.HopeResume = { open: open, snapshot: snapshot };

  var s0 = snapshot();
  // tombol tetap di Dashboard supaya pilihan bisa dibuka lagi kapan saja
  var nb = document.getElementById('nextStep');
  if (nb && s0.any) {
    var b = el('button', 'btn btn--ghost', 'Mulai dari awal'); b.type = 'button'; b.id = 'restartAll';
    b.addEventListener('click', function () { open(); var a = dlg.querySelector('[data-ask-restart]'); if (a) a.click(); });
    nb.parentNode.appendChild(b);
  }
  var seen = false; try { seen = sessionStorage.getItem(SEEN) === '1'; } catch (e) { /* abaikan */ }
  if (s0.any && !seen && typeof HTMLDialogElement !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open();
  }
})();
