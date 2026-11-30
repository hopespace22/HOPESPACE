/* HOPE SPACE — Halaman sambutan: simpan nama/kode peserta (localStorage), lalu ke Dashboard. */
(function () {
  'use strict';
  var DASH = 'worksheet-tracker.html';
  var change = /(^|[?&])ubah(=|&|$)/.test(location.search);
  var existing = window.HopeUser.get();
  if (existing && !change) { location.replace(DASH); return; }

  var input = document.getElementById('nameInput'), err = document.getElementById('nameErr'), form = document.getElementById('nameForm');
  if (existing) { input.value = existing; document.getElementById('cancelLink').hidden = false; }
  function show(msg) { err.textContent = msg; err.hidden = !msg; input.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
  input.addEventListener('input', function () { show(''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = window.HopeUser.check(input.value);
    if (!r.ok) { show(r.msg); input.focus(); return; }
    if (!window.HopeUser.set(r.name)) { show('Nama tidak bisa disimpan di browser ini. Pastikan penyimpanan lokal tidak diblokir.'); return; }
    location.href = DASH;
  });
  if (!existing) input.focus();
})();
