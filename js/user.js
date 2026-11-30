/* HOPE SPACE — Identitas pengguna sederhana (tanpa akun/login).
   Satu sumber data: localStorage 'hopespace_user' = { name, updatedAt }. */
(function () {
  'use strict';
  var KEY = 'hopespace_user';
  function read() {
    try { var o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o.name === 'string' && o.name.trim() ? o : null; }
    catch (e) { return null; }
  }
  var HU = window.HopeUser = {
    key: KEY,
    get: function () { var o = read(); return o ? o.name : ''; },
    set: function (name) {
      try { localStorage.setItem(KEY, JSON.stringify({ name: name, updatedAt: new Date().toISOString() })); return true; }
      catch (e) { return false; }
    },
    // nama/kode harus singkat dan bukan email / nomor HP
    check: function (raw) {
      var n = String(raw || '').replace(/\s+/g, ' ').trim();
      if (!n) return { ok: false, msg: 'Isi dulu nama panggilan atau kode pesertamu, ya.' };
      if (n.length > 30) return { ok: false, msg: 'Maksimal 30 karakter, ya.' };
      if (/@/.test(n) || /\d[\d\s.\-+]{6,}\d/.test(n) || /https?:|www\./i.test(n)) return { ok: false, msg: 'Pakai nama panggilan atau kode saja, bukan email, nomor HP, atau tautan.' };
      return { ok: true, name: n };
    }
  };

  var name = HU.get();
  Array.prototype.forEach.call(document.querySelectorAll('[data-user-name]'), function (el) {
    el.textContent = name || el.getAttribute('data-fallback') || '';
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-greet]'), function (el) {
    if (name) { el.textContent = el.getAttribute('data-greet').replace('{nama}', name); el.hidden = false; }
    else if (!el.hasAttribute('data-greet-keep')) el.hidden = true;
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-user-only]'), function (el) { el.hidden = !name; });
})();
