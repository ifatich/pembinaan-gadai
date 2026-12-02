# Acuan Pembinaan Gadai

Prioritaskan kesesuaian Figma dan konsistensi design system. Gunakan komponen Kitvue dari `@/components`, `GButton` untuk tombol dan `GModalBottomSheet` untuk modal. Jangan mengubah `node_modules`.

Rute `/` adalah login, `/beranda` adalah beranda dan `/pembinaan-gadai` adalah daftar. Data pada `src/views/pembinaan-gadai/shared/data/prototypeData.ts` merupakan data contoh. Pertahankan role melalui `usePembinaanRole.ts`.

Daftar berada di `src/views/pembinaan-gadai/daftar/`; komponen, data, role dan gaya tabel bersama berada di `src/views/pembinaan-gadai/shared/`. Detail, survey, delegasi, persetujuan dan riwayat belum disertakan pada rilis awal.

Jalankan `pnpm type-check`, `pnpm test` dan `pnpm build` setelah perubahan.
