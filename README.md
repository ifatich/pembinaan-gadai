# Pembinaan Gadai

Prototype SPRINT untuk Daftar Pembinaan Gadai. Prototype mencakup pemilihan role, login, beranda, daftar, detail, survey individual dan bulk, delegasi, persetujuan, riwayat, serta alur pengajuan yang tersedia. Data contoh dan hasil aksi disimpan di browser, tanpa backend. Halaman pemilihan role dan login dapat diakses tanpa sesi; halaman lainnya memerlukan sesi login prototype. Nilai password yang terisi adalah placeholder publik `demo`, bukan kredensial layanan.

```sh
pnpm install
pnpm dev
```

Pemeriksaan: `pnpm type-check`, `pnpm test`, dan `pnpm build`.

## GitHub Pages

Push ke `main` menjalankan pemeriksaan, build, dan deploy melalui GitHub Actions ke <https://ifatich.github.io/pembinaan-gadai/>. Pengaturan Pages menggunakan sumber **GitHub Actions**. File `public/404.html` meneruskan tautan langsung ke Vue Router karena GitHub Pages menyajikan halaman 404 untuk rute SPA.

Untuk memeriksa build dengan base path Pages secara lokal:

```sh
VITE_BASE_PATH=/pembinaan-gadai/ pnpm build
pnpm preview
```
