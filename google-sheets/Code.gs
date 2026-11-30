/**
 * HOPE SPACE — penerima data untuk Google Sheets.
 * Tempel seluruh file ini di Apps Script (lihat PETUNJUK.md), ubah TOKEN, lalu Deploy sebagai Web app.
 * Satu pengisian = satu baris di sheet "Hasil" (ID yang sama diperbarui, bukan digandakan).
 * Isian modul masuk ke sheet "Isian_Modul" (format panjang: satu isian per baris).
 */
var TOKEN = 'GANTI-DENGAN-KODE-RAHASIA-KAMU';   // harus sama dengan HOPESPACE_TOKEN di js/config.js
var SHEET_HASIL = 'Hasil';
var SHEET_MODUL = 'Isian_Modul';

function doGet() {
  return json_({ ok: true, info: 'HOPE SPACE endpoint aktif' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    if (!d || d.token !== TOKEN) return json_({ ok: false, error: 'token' });
    if (!d.runId || !d.pre || !d.post || d.pre.length !== 12 || d.post.length !== 12) return json_({ ok: false, error: 'data' });
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    upsertRow_(getSheet_(ss, SHEET_HASIL, headers_()), d.runId, 2, buildRow_(d));
    replaceModules_(getSheet_(ss, SHEET_MODUL, ['Run ID', 'Peserta', 'Pengisian ke', 'Modul', 'Kolom', 'Isi']), d);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) { /* abaikan */ }
  }
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// cegah rumus injeksi di sel (teks yang diawali = + - @)
function safe_(v) {
  if (typeof v !== 'string') return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function sum_(a, f, t) { var s = 0; for (var i = f - 1; i < t; i++) s += Number(a[i]); return s; }
function scores_(a) { return [sum_(a, 1, 4), sum_(a, 5, 8), sum_(a, 9, 12), sum_(a, 1, 12)]; } // Goals, Pathways, Agency, Total

function headers_() {
  var h = ['Waktu Kirim', 'Run ID', 'Pengisian ke', 'Peserta', 'Mulai (Pretest)', 'Selesai (Posttest)'], i;
  for (i = 1; i <= 12; i++) h.push('Pre_' + i);
  h.push('Pre_Goals', 'Pre_Pathways', 'Pre_Agency', 'Pre_Total');
  for (i = 1; i <= 12; i++) h.push('Post_' + i);
  h.push('Post_Goals', 'Post_Pathways', 'Post_Agency', 'Post_Total');
  h.push('Selisih_Goals', 'Selisih_Pathways', 'Selisih_Agency', 'Selisih_Total', 'Refleksi_1', 'Refleksi_2', 'Refleksi_3');
  return h;
}

function buildRow_(d) {
  var a = scores_(d.pre), b = scores_(d.post), r = d.reflection || {};
  var row = [new Date(), d.runId, d.number, safe_(d.name || ''), d.startedAt || '', d.completedAt || ''];
  row = row.concat(d.pre.map(Number), a, d.post.map(Number), b);
  row.push(b[0] - a[0], b[1] - a[1], b[2] - a[2], b[3] - a[3], safe_(r.r1 || ''), safe_(r.r2 || ''), safe_(r.r3 || ''));
  return row;
}

function getSheet_(ss, name, head) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); }
  return sh;
}

function upsertRow_(sh, id, col, row) {
  var last = sh.getLastRow(), at = -1;
  if (last > 1) {
    var ids = sh.getRange(2, col, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) { at = i + 2; break; }
  }
  if (at > 0) sh.getRange(at, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
}

function replaceModules_(sh, d) {
  var last = sh.getLastRow();
  if (last > 1) {                                   // hapus isian lama pengisian yang sama, tulis ulang
    var ids = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(d.runId)) sh.deleteRow(i + 2);
  }
  var rows = [], m, k, f;
  for (m = 1; m <= 4; m++) {
    f = (d.modules && d.modules[m] && d.modules[m].fields) || {};
    for (k in f) if (String(f[k] || '').trim()) rows.push([d.runId, safe_(d.name || ''), d.number, m, k, safe_(String(f[k]))]);
  }
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 6).setValues(rows);
}
