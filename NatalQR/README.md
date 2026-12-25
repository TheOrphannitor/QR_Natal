# NatalQR — HKBP Simorangkir 2026

Website statis untuk membagikan tata ibadah Natal Remaja & Naposobulung.
Tanpa database, backend, akun, atau instalasi package website.

## 1. Buka proyek

Ekstrak ZIP. Buka folder `NatalQR` di VS Code (folder yang berisi `vercel.json`).
PDF asli berada di `public/Acara_RN_2026.pdf`.

Untuk preview lokal, buka `public/index.html` di browser atau gunakan Live Server
pada folder public. PDF akan membuka lewat penampil PDF browser, jika tersedia.

## 2. Deploy ke Vercel

Dari terminal PowerShell VS Code pada folder NatalQR:

```powershell
vercel --prod
```

Jika Vercel CLI belum terpasang, jalankan `npx vercel --prod`.
Pilih scope/akun, buat proyek baru pada deploy pertama, dan gunakan folder saat ini.
Konfigurasi pada vercel.json menggunakan Framework Other, tanpa build,
dengan output directory public.

Di dashboard Vercel, periksa Project > Settings > Domains dan gunakan domain
production yang ditetapkan (bukan URL unik hasil tiap deployment). Pastikan
Production tidak dilindungi login/password sehingga bisa diakses jemaat.

Contoh (ganti nama proyek dengan domain production sebenarnya):
- Halaman pembuka: https://nama-proyek.vercel.app/
- PDF langsung: https://nama-proyek.vercel.app/Acara_RN_2026.pdf

Uji kedua URL dari mode incognito pada laptop dan smartphone sebelum membuat QR.

## 3. Buat QR Code untuk dicetak

Jalankan dari folder NatalQR setelah deployment berhasil, menggunakan Node.js
(yang sudah terpasang di laptop kamu).

```powershell
node tools/generate-qr.cjs "https://nama-proyek.vercel.app/Acara_RN_2026.pdf"
```

Ganti URL contoh dengan URL asli. QR langsung menuju PDF. Jika lebih suka
halaman pembuka dengan opsi baca dan unduh, gunakan URL root domain saja,
dan jangan ubah target setelah QR dicetak.

Output lokal ada di folder `qr-output`:
- QR_Natal_2026.png (resolusi minimal 1200×1200 piksel)
- QR_Natal_2026.svg (vektor, disarankan untuk cetak)
- URL_QR.txt (URL yang dikodekan)

QR dibuat secara lokal, tidak memakai layanan QR pihak ketiga, dan tidak memiliki
masa berlaku tersendiri. Uji scan dari smartphone dengan data seluler; beberapa
browser mungkin mengunduh PDF alih-alih menampilkannya. Jangan memotong bingkai
putih QR. Cetak dengan kontras hitam-putih dan sesuaikan ukurannya dengan jarak scan.

## 4. Revisi PDF tanpa mengubah QR

1. Ganti isi file `public/Acara_RN_2026.pdf` dengan PDF revisi (nama harus sama).
2. Jika jumlah halaman/jadwal berubah, sesuaikan informasi di public/index.html.
3. Jalankan `vercel --prod` pada proyek Vercel yang sama.
4. Buka ulang URL production dan scan QR yang lama, gunakan incognito jika perlu.

URL tetap sama selama proyek, domain production, dan path dokumen tidak diubah
atau dihapus. Jika dokumen awal Word, simpan sebagai PDF terlebih dahulu.

PDF ini dipublikasikan secara terbuka saat kamu melakukan deployment. Pastikan
panitia memang mengizinkan publikasi isinya. File salinan lokal belum di-host.

## Struktur

```text
NatalQR/
  public/
    index.html
    styles.css
    Acara_RN_2026.pdf
  tools/
    generate-qr.cjs
    vendor/
  vercel.json
  .vercelignore
  .gitignore
  README.md
```

Generator QR menggunakan QRCode for JavaScript karya Kazuhiko Arase, dalam
adaptasi Node.js yang dibundel oleh qrcode-terminal 0.12.0. Lisensi tercantum
di tools/vendor/.
