/**
 * HOPE SPACE — penerima data untuk Google Sheets.
 * Tempel seluruh file ini di Apps Script (lihat PETUNJUK.md), ubah TOKEN, lalu Deploy sebagai Web app.
 * Satu pengisian = satu baris di sheet "Hasil" (ID yang sama diperbarui, bukan digandakan).
 * Isian modul masuk ke dua sheet:
 *   - "Isian_Modul_Lebar": SATU BARIS PER PESERTA, kolom dibuat otomatis sesuai pertanyaan
 *     (baris 1 = kode kolom, mis. 2_sm2; baris 2 = teks pertanyaan). Kolom baru ditambahkan sendiri bila ada pertanyaan baru.
 *   - "Isian_Modul": format panjang (satu isian per baris), cocok untuk pivot.
 */
var TOKEN = 'GANTI-DENGAN-KODE-RAHASIA-KAMU';   // harus sama dengan HOPESPACE_TOKEN di js/config.js
var SHEET_HASIL = 'Hasil';
var SHEET_MODUL = 'Isian_Modul';
var SHEET_LEBAR = 'Isian_Modul_Lebar';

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
    upsertWide_(ss, d);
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

/* ---------- Sheet lebar: satu baris per pengisian, kolom otomatis sesuai pertanyaan ---------- */
var FIXED_ = ['Waktu Kirim', 'Run ID', 'Pengisian ke', 'Peserta'];   // kolom tetap di kiri; Run ID = kolom ke-2

function upsertWide_(ss, d) {
  var sh = ss.getSheetByName(SHEET_LEBAR) || ss.insertSheet(SHEET_LEBAR);
  if (sh.getLastRow() === 0) {
    sh.appendRow(FIXED_);
    sh.appendRow(FIXED_.map(function () { return ''; }));
    sh.setFrozenRows(2);
    sh.setFrozenColumns(FIXED_.length);
  }
  var cols = d.columns || [], i;
  var lastCol = Math.max(sh.getLastColumn(), FIXED_.length);
  var keys = sh.getRange(1, 1, 1, lastCol).getValues()[0];          // kode kolom yang sudah ada
  var at = {};                                                      // kode -> nomor kolom (mulai 1)
  for (i = 0; i < keys.length; i++) if (keys[i] !== '') at[String(keys[i])] = i + 1;
  // tambahkan kolom yang belum ada, sesuai urutan kamus pertanyaan
  var add = [];
  for (i = 0; i < cols.length; i++) if (cols[i] && cols[i].k && !at[cols[i].k]) add.push(cols[i]);
  if (add.length) {
    var start = lastCol + 1;
    sh.getRange(1, start, 1, add.length).setValues([add.map(function (c) { return String(c.k); })]);
    sh.getRange(2, start, 1, add.length).setValues([add.map(function (c) { return 'Modul ' + c.m + ' \u00b7 ' + c.ws + ' \u00b7 ' + c.q; })]);
    for (i = 0; i < add.length; i++) at[String(add[i].k)] = start + i;
    lastCol = start + add.length - 1;
    sh.getRange(1, 1, 1, lastCol).setFontWeight('bold');
    sh.getRange(2, 1, 1, lastCol).setWrap(true).setFontStyle('italic').setVerticalAlignment('top');
  }
  // susun baris: kolom tetap + isian per kode (modul_kunci)
  var row = [], f, m, k;
  for (i = 0; i < lastCol; i++) row.push('');
  row[0] = new Date(); row[1] = d.runId; row[2] = d.number; row[3] = safe_(d.name || '');
  for (m = 1; m <= 4; m++) {
    f = (d.modules && d.modules[m] && d.modules[m].fields) || {};
    for (k in f) {
      var col = at[m + '_' + k];
      if (!col) {                                                   // kunci di luar kamus: buat kolomnya juga
        lastCol++; col = lastCol; at[m + '_' + k] = col;
        sh.getRange(1, col).setValue(m + '_' + k); sh.getRange(2, col).setValue('Modul ' + m + ' \u00b7 ' + k);
        row.push('');
      }
      if (String(f[k] || '').trim()) row[col - 1] = safe_(String(f[k]));
    }
  }
  // cari baris Run ID yang sama (mulai baris 3), perbarui; kalau belum ada, tambahkan
  var last = sh.getLastRow(), target = -1;
  if (last > 2) {
    var ids = sh.getRange(3, 2, last - 2, 1).getValues();
    for (i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(d.runId)) { target = i + 3; break; }
  }
  if (target < 0) target = Math.max(last, 2) + 1;
  sh.getRange(target, 1, 1, row.length).setValues([row]);
}
