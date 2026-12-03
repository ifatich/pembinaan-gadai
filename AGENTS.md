# Acuan Pembinaan Gadai

Prioritaskan kesesuaian Figma dan konsistensi design system. Gunakan komponen Kitvue dari `@/components`, `GButton` untuk tombol dan `GModalBottomSheet` untuk modal. Jangan mengubah `node_modules`.

Rute `/` adalah pemilihan role, `/login` adalah login, `/beranda` adalah beranda dan `/pembinaan-gadai` adalah daftar. Data pada `src/views/pembinaan-gadai/shared/data/prototypeData.ts` merupakan data contoh. Pertahankan role melalui `usePembinaanRole.ts`.

Daftar berada di `src/views/pembinaan-gadai/daftar/`; komponen, data, role dan gaya tabel bersama berada di `src/views/pembinaan-gadai/shared/`. Detail, survey dan delegasi tersedia pada folder masing-masing. Persetujuan dan daftar riwayat belum disertakan. Survey dan delegasi menyimpan data prototype di localStorage, bukan backend.

Jalankan `pnpm type-check`, `pnpm test` dan `pnpm build` setelah perubahan.

Pada daftar utama, Pemimpin Cabang, Penaksir, dan Pengelola Agunan dapat memilih beberapa nasabah untuk survey. Pemimpin Cabang dan Penaksir dapat mengirim delegasi; Pengelola Agunan tidak memiliki aksi pengiriman delegasi. Halaman penerimaan delegasi dan menu lain yang belum dirilis tetap di luar cakupan checkout ini.
