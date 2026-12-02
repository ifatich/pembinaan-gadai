# Pembinaan Gadai

Prototype SPRINT untuk Daftar Pembinaan Gadai. Rilis awal mencakup login, beranda, daftar, filter, pengurutan, pemilihan nasabah dan paginasi. Data merupakan contoh lokal. Aksi detail, survey dan delegasi dinonaktifkan sampai modul terkait tersedia.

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
