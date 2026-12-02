/* HOPE SPACE — kirim hasil ke Google Sheets (opt-in per pengisian, atas persetujuan peserta).
   Status kirim disimpan di 'hopespace_sync' = { [runId]: { consentAt, sentAt } }.
   Pengiriman memakai mode no-cors, jadi balasan server tidak bisa dibaca: "terkirim" berarti permintaan berhasil keluar dari browser. */
(function () {
  'use strict';
  var KEY = 'hopespace_sync';
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* abaikan */ } }
  function url() { return String(window.HOPESPACE_SHEETS_URL || ''); }

  function payload(run) {
    var mods = {};
    for (var i = 1; i <= 4; i++) { var m = (run.modules && run.modules[i]) || {}; mods[i] = { fields: m.fields || {} }; }
    return {
      token: String(window.HOPESPACE_TOKEN || ''),
      runId: run.id, number: run.number, name: run.name || '',
      startedAt: run.startedAt, completedAt: run.completedAt,
      pre: run.pre.answers, post: run.post.answers,
      reflection: run.reflection || {}, modules: mods,
      columns: window.HOPE_COLUMNS || []          // urutan + teks pertanyaan, agar sheet membuat kolom otomatis
    };
  }

  window.HopeSync = {
    enabled: function () { return /^https:\/\/script\.google\.com\//.test(url()); },
    status: function (id) { return read()[id] || null; },
    /* Kirim (atau kirim ulang) satu pengisian. consent=true wajib pada pengiriman pertama. */
    send: function (run, consent) {
      var all = read(), st = all[run.id] || {};
      if (!st.consentAt && !consent) return Promise.reject(new Error('consent'));
      if (!window.HopeSync.enabled()) return Promise.reject(new Error('disabled'));
      return fetch(url(), { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload(run)) })
        .then(function () {
          var now = new Date().toISOString(), o = read();
          o[run.id] = { consentAt: st.consentAt || now, sentAt: now };
          write(o); return o[run.id];
        });
    },
    /* Perbarui otomatis bila pengisian ini sudah pernah dikirim (mis. refleksi diubah) */
    resendIfSent: function (run) {
      if (!run || !window.HopeSync.enabled() || !(read()[run.id] || {}).sentAt) return Promise.resolve(null);
      return window.HopeSync.send(run, false).catch(function () { return null; });
    }
  };
})();
