# Menyambungkan HOPE SPACE ke Google Sheets

Waktu: ± 5 menit. Gratis. Hanya perlu akun Google (misalnya hopespacee@gmail.com).

1. Buka https://sheets.google.com → buat spreadsheet baru, beri nama **HOPE SPACE Data**.
2. Menu **Ekstensi → Apps Script**. Hapus isi bawaan, lalu tempel seluruh isi `Code.gs`.
3. Ubah baris `var TOKEN = '...'` menjadi kode rahasia buatanmu (bebas, misalnya `hs-8392-kuda`). Klik **Simpan**.
4. Klik **Deploy → Deployment baru** → ikon roda gigi → pilih **Aplikasi web**.
   - *Jalankan sebagai*: **Saya**
   - *Yang memiliki akses*: **Siapa saja**
   Klik **Deploy**, setujui izin yang diminta (jika muncul "belum diverifikasi": Lanjutan → Buka proyek).
5. Salin **URL aplikasi web** (berakhiran `/exec`).
6. Buka `js/config.js` di folder website, isi:
   ```js
   window.HOPESPACE_SHEETS_URL = 'URL-yang-tadi-disalin';
   window.HOPESPACE_TOKEN = 'kode-rahasia-yang-sama-dengan-di-Code.gs';
   ```
7. Unggah ulang website. Di halaman Hasil Akhir akan muncul kartu "Kirim hasilmu ke tim HOPE SPACE".

## Hasil di spreadsheet
- Sheet **Hasil**: satu baris per pengisian (jawaban Pretest/Posttest 1–12, skor Goals/Pathways/Agency/Total, selisih, refleksi).
- Sheet **Isian_Modul_Lebar** (baru): **satu baris per peserta**. Kolom dibuat **otomatis** sesuai pertanyaan: baris 1 berisi kode kolom (mis. `2_sm2` = Modul 2, isian `sm2`), baris 2 berisi teks pertanyaannya. Kalau suatu hari ada pertanyaan baru, kolomnya ditambahkan sendiri di sebelah kanan tanpa menggeser kolom lama. Kirim ulang memperbarui baris yang sama.
- Sheet **Isian_Modul**: isian worksheet modul dalam format panjang (satu isian per baris), cocok untuk pivot.
- Pengiriman ulang (mis. refleksi diubah) memperbarui baris yang sama, tidak menggandakan.

## Memperbarui skrip yang sudah terpasang
Kalau sheet sudah pernah disambungkan: tempel ulang isi `Code.gs` yang baru, lalu **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy**. URL tidak berubah. Pastikan `js/labels.js` ikut terunggah bersama website. Sheet **Isian_Modul_Lebar** akan dibuat otomatis pada pengiriman berikutnya. Sheet atau kolom lama (mis. `2_s1`, `2_p5`) tidak dihapus: kolom itu hanya berhenti terisi.

## Catatan
- Setiap kali kamu mengubah `Code.gs`, buat **Deployment baru / versi baru** agar perubahan berlaku.
- Token ada di kode website, jadi hanya penghalang spam ringan, bukan pengaman data. Jangan taruh data sensitif lain di sheet yang sama.
- Pengiriman hanya terjadi bila peserta mencentang persetujuan. Gunakan kode peserta, bukan nama asli, bila memungkinkan.
- Kalau `HOPESPACE_SHEETS_URL` dikosongkan, kartu kirim otomatis tidak muncul.
