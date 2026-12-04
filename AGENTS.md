# Aturan pengerjaan Pembinaan Gadai

Dokumen ini menjadi acuan untuk perubahan berikutnya pada prototype. Prioritasnya adalah kesesuaian dengan Figma, konsistensi design system, penggunaan ulang komponen, lalu kelengkapan alur. Instruksi pengguna dan desain Figma yang dirujuk untuk pekerjaan terbaru tetap menjadi sumber utama jika ada perbedaan.

## Cara bekerja

- Periksa node Figma yang relevan, termasuk ukuran, auto-layout, warna, tipografi, aset, dan keadaan interaksi. Bandingkan dengan hasil render pada ukuran viewport yang sama; jangan mengandalkan gambar atau nama layer saja.
- Cari komponen di `src/components.ts`, `src/components/shared/`, dan `kitvue-public` sebelum membuat komponen atau gaya baru. Gunakan komponen yang ada apabila mendukung desain dan perilaku yang diperlukan.
- Pertahankan pola dan token yang sama untuk tampilan yang serupa. Buat komponen bersama bila pola digunakan berulang; jangan menyalin CSS atau membuat versi komponen yang hampir sama untuk tiap halaman.
- Kustomisasi hanya bagian yang diperlukan untuk memenuhi Figma. Catat alasan dan batasannya di dekat kode jika komponen Kitvue tidak mendukung kebutuhan tertentu. Jangan mengedit file dalam `node_modules`.
- Periksa tampilan desktop dan ponsel, keadaan kosong, terisi, disabled, validasi, loading bila ada, serta navigasi dan aksi yang diubah.

## Kitvue: modal dan button wajib

- Semua modal, dialog konfirmasi, dan bottom sheet baru harus menggunakan **`ModalBottomSheet`** melalui alias `GModalBottomSheet` atau `ModalBottomSheet` dari `@/components`. Jangan membuat modal atau overlay sendiri dan jangan memakai `BModal` atau `CustomModal` langsung di halaman.
- Di proyek ini `kitvue-public` menyediakan `CustomModal`; [wrapper bersama](src/components/shared/modal/ModalBottomSheet.vue) menggunakannya sebagai dasar untuk modal desktop dan bottom sheet ponsel. Pakai wrapper tersebut sebagai API standar proyek. Jangan mengasumsikan paket saat ini mengekspor `ModalBottomSheet` langsung.
- Gunakan `v-model`, slot `#body` dan `#footer`, serta props yang tersedia (`title`, `size`, `scrollable`, `persistent`, `showCloseButton`, `hideDivider`, dan `useBottomSheet`). Pastikan konten panjang dapat digulir dan kontrol di footer tetap terjangkau. Pertahankan penanganan lapisan kalender Kitvue ketika dibuka dari modal.
- Semua button aksi produk harus menggunakan **`GButton` / `Button` Kitvue** dari `@/components`; jangan membuat ulang tampilan button dengan elemen HTML dan CSS sendiri. Tombol ikon murni atau kontrol semantik internal komponen dapat menggunakan elemen native bila komponen Kitvue tidak mendukung kebutuhannya.
- `type` pada `GButton` adalah **varian visual**, bukan atribut native HTML. Gunakan `primary` untuk aksi utama, `neutral` untuk aksi netral/kembali, `secondary` untuk aksi outline hijau, dan `tertiary` untuk aksi berbentuk tautan, sesuai Figma. Pilih `size` berdasarkan komponen dan desain; jangan menimpa ukuran secara global.
- Untuk pasangan **Reset Filter / Cari** seperti contoh acuan, gunakan `GButton` varian `neutral` dan `secondary` secara berurutan. Implementasi saat ini ada di `PembinaanGadaiListPage.vue`: keduanya memakai `size="md"` bawaan Kitvue (tinggi 40 px), dengan pengaturan lokal hanya untuk lebar desktop 164 px; jangan override warna atau tinggi button; pertahankan jarak dan keadaan responsif sesuai node Figma.
- `GButton` saat ini merender `<button>` tanpa prop khusus untuk tipe native. Di dalam `<form>`, pastikan aksi non-submit tidak memicu submit yang tidak diinginkan; jangan gunakan `type="button"` sebagai pengganti varian visual Kitvue.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GButton, GModalBottomSheet } from '@/components'

const open = ref(false)
</script>

<template>
  <GButton label="Buka" type="primary" size="md" @click="open = true" />
  <GModalBottomSheet v-model="open" title="Konfirmasi" size="sm">
    <template #body>Pastikan data sudah benar.</template>
    <template #footer>
      <GButton label="Kembali" type="neutral" size="md" @click="open = false" />
    </template>
  </GModalBottomSheet>
</template>
```

## Komponen dan pola yang sudah tersedia

| Kebutuhan | Acuan proyek |
| --- | --- |
| Shell SPRINT, navbar, breadcrumb, area konten, footer, dan action bar | `src/components/shared/admin-layout/SprintModuleShell.vue` dan `SprintNavbar.vue` |
| Bagian konten yang dapat dibuka/tutup | `src/components/shared/card/ModuleSectionCard.vue` |
| Indikator tahapan ponsel | `src/components/shared/stepper/MobileStepperBanner.vue` |
| Modal / bottom sheet responsif | `src/components/shared/modal/ModalBottomSheet.vue` melalui `GModalBottomSheet` |
| Formulir | `GInputText`, `GDropdown`, `GInputSmallDate`, `GTextArea`, `GRadio`, `GAlert`, dan komponen Kitvue lain dari `@/components` |
| Status pembinaan | `src/views/pembinaan-gadai/shared/components/CoachingStatus.vue`, pembungkus `GBadge` Kitvue untuk status hijau dan oranye |
| Foto survey eksposur tinggi | `src/views/pembinaan-gadai/survey/SurveyPhotoField.vue`, pembungkus `GFilePickerLG` Kitvue dengan batas gambar 1 MB |
| Jumlah baris tabel | `src/views/pembinaan-gadai/shared/components/RowsPerPage.vue`, kontrol bersama 52 × 24 px |
| Paginasi | `GTablePagination` Kitvue |
| Scroll horizontal tabel | `src/views/pembinaan-gadai/shared/styles/table-scroll.css`; area harus bisa difokuskan dan memiliki label yang menjelaskan tabel |
| Dialog delegasi dan detail riwayat | `delegasi/DelegationDialog.vue` dan `detail/HistoryDetailDialog.vue` di `src/views/pembinaan-gadai/`; keduanya menggunakan `GModalBottomSheet` |
| Ilustrasi berhasil | `src/components/shared/illustration/SubmissionSuccessIllustration.vue` |

Tabel daftar dan portofolio saat ini menggunakan tabel native karena komponen tabel Kitvue yang tersedia belum menyediakan kombinasi checkbox header, kolom pertama dan aksi yang sticky, serta kebutuhan ukuran kolom Figma. Checkbox native mempertahankan dukungan keyboard. Pertimbangkan kembali Kitvue bila kemampuannya berubah; jangan mengganti komponen hanya berdasarkan nama tanpa memeriksa perilakunya.

### Pemetaan implementasi dan penyesuaian

`src/components.ts` adalah sumber alias yang tersedia: alias `G*` umumnya mengekspor komponen `kitvue-public`, sedangkan beberapa alias mengarah ke wrapper lokal. Periksa implementasi dan props pada versi yang terpasang sebelum menggunakannya. Rujukan untuk layar yang sudah ada:

| Kebutuhan | Komponen dan cara pakai saat ini |
| --- | --- |
| Button dan dialog | `GButton` langsung dari Kitvue; `GModalBottomSheet` adalah wrapper lokal atas `CustomModal` Kitvue. Wrapper menetapkan judul 18 px/26 px tebal, lebar modal `sm` 360 px di desktop, scroll untuk konten panjang, dan bottom sheet pada lebar ≤768 px. Gunakan `title` pada wrapper agar gaya judul dan tombol tutup konsisten. Contoh: `DelegationDialog.vue`, `HistoryDetailDialog.vue`, dan modal survey. |
| Alert informasi dan validasi | `GAlert` Kitvue dengan `color`, `variant`, dan `label`; contoh pada `PembinaanGadaiSurveyPage.vue` dan `PembinaanGadaiDetailPage.vue`. |
| Input, filter, pilihan | `GInputText`, `GDropdown`, `GInputSmallDate`, `GTextArea`, dan `GRadio` dari `@/components`; periksa penggunaan aktual di daftar, survey, dan dialog delegasi untuk format `items`, `v-model`, dan penyesuaian lokal. Survey memakai `CustomCheckbox` langsung dari `kitvue-public/src/components/Checkbox/CustomCheckbox.vue` untuk pilihan aktivitas. |
| Badge status | `CoachingStatus.vue` membungkus `GBadge`; status dan warna dikendalikan melalui prop `status`. Gunakan wrapper ini pada daftar/detail agar penyesuaian padding dan warna tidak diduplikasi. |
| Foto survey | `SurveyPhotoField.vue` membungkus `FilePickerLG` yang diimpor langsung dari `kitvue-public/src/components/Filepicker/FilePickerLG.vue`, mengatur ID input agar unik, menerima satu gambar, dan mengirim `change` berisi `File` atau `null`. Batas ukuran 1 MB ditangani picker Kitvue; wrapper memeriksa tipe gambar dan menampilkan petunjuk. |
| Tabel dan paginasi | Daftar dan portofolio memakai tabel native serta `GTablePagination`; `RowsPerPage.vue` memakai `select` native berlabel untuk ukuran yang sesuai rancangan. Gunakan `table-scroll.css` untuk area tabel yang dapat digulir. Ini bukan aturan untuk seluruh tabel: `GTable` tersedia dan digunakan pada `step-5/Step5DataReviewView.vue`. |
| Bagian modul dan shell | `SprintModuleShell.vue` mengatur struktur halaman; `ModuleSectionCard.vue` mengatur section yang bisa dibuka/tutup; `MobileStepperBanner.vue` digunakan untuk tahap di ponsel. Side stepper survey pada `PembinaanGadaiSurveyPage.vue` saat ini adalah implementasi lokal, bukan `GStepper`. |
| Komponen domain pengajuan | `src/components/modules/pembinaan-gadai/index.ts` mengekspor `PembinaanGadaiReadonlyInfoGrid`, `PembinaanGadaiCollateralTable`, `PembinaanGadaiApplicationDropdowns`, `PembinaanGadaiAutoValueField`, dan opsi domain. `PembinaanGadaiCollateralFormModal.vue` menggunakan `GModalBottomSheet` dan diimpor langsung. Ini adalah komponen alur pengajuan yang ada, bukan komponen khusus bulk survey. |

Kustomisasi `:deep` atau `:global` yang diperlukan untuk komponen pihak ketiga berada di wrapper atau halaman terkait; jangan menyalinnya ke halaman lain tanpa memeriksa apakah dapat digunakan bersama. `PembinaanGadaiView.vue` dan `step-1/Step1PengajuanView.vue` masih mempunyai penggunaan `GModal` pada alur pengajuan lama. Itu adalah kondisi kode yang ada, bukan contoh untuk modal baru; gunakan `GModalBottomSheet` sesuai aturan di atas saat mengerjakan modal terkait.

## Layout, token, dan aset

- Gunakan `SprintModuleShell` untuk halaman modul SPRINT. Lebar konten desktop yang dipakai prototype adalah maksimal 1152 px; jangan menetapkan lebar berbeda tanpa acuan Figma. Pertahankan footer dan ruang untuk action bar tetap.
- Pada desktop, kelompokkan section yang merupakan satu kartu dan gunakan pemisah 8 px sesuai desain. Pada ponsel, gunakan section putih edge-to-edge, jarak antarseksi 8 px, dan `MobileStepperBanner` untuk alur bertahap bila tidak ada desain ponsel khusus.
- Kartu yang di Figma menggunakan **hug content** harus mengikuti isi pada sumbu yang dimaksud, bukan otomatis melebar atau memanjang mengikuti grid induk. Periksa juga padding dan `box-sizing`.
- Gunakan token `--g-kit-*` yang tersedia, khususnya `black-80/60/50/40/20/10`, `white`, `lime-50/10`, `orange-50/10`, dan `red-50`. Gunakan `--g-kit-font-weight-normal` dan `--g-kit-font-weight-bold`; jangan membuat nama token yang tidak tersedia. Gunakan aset ikon Kitvue atau aset Figma proyek sebelum membuat aset baru.
- Pastikan `kitvue-public/src/assets/scss/g-kit.scss` dan `bootstrap-vue-next/dist/bootstrap-vue-next.css` tetap dimuat di `src/main.ts`; stylesheet kedua diperlukan agar komponen Bootstrap Vue Next seperti modal tampil dengan benar.

## Rute dan data prototype

- `/` adalah pemilihan role, `/login` adalah login, `/beranda` adalah beranda, `/pembinaan-gadai` adalah daftar, dan detail/survey berada di bawah `/pembinaan-gadai`. Pertahankan kompatibilitas `/login` dan rute lama yang sudah disediakan kecuali ada instruksi baru.
- Gunakan `usePembinaanRole.ts` ketika label role atau navigasi modul perlu mempertahankan parameter role. Jangan membuang ID terpilih ketika meneruskan survey massal.
- Akun demo tersedia untuk Wilayah, Area, Pinca/Cabang, Outlet, Pengelola Agunan, SPI, dan RKA. Wilayah–Outlet dan Pengelola Agunan menggunakan aksi bulk; SPI/RKA memakai aksi per baris tanpa checkbox bulk. Pengelola Agunan tidak mengirim delegasi dari daftar utama. Pada daftar penerimaan delegasi, Pemimpin Cabang tidak memiliki aksi; Penaksir dan Pengelola Agunan dapat melihat detail serta memproses survey secara individual atau bulk. Semua role langsung melihat data saat membuka daftar; SPI/RKA dapat memilih filter wilayah. Tombol Cari menerapkan filter dan Reset Filter menampilkan kembali data awal. Ini simulasi antarmuka, bukan otorisasi backend.
- Menu Pembinaan Kredit pada beranda mengikuti mapping Figma: SPI/RKA hanya Daftar; Pengelola Agunan Daftar, Delegasi, dan Riwayat; Wilayah Daftar, Persetujuan, dan Riwayat; Area dan Pinca keempat menu; Outlet/Penaksir Daftar, Delegasi, dan Riwayat. Konfigurasi berada di `roleConfiguration` pada `usePembinaanRole.ts`.
- Data pada `prototypeData.ts` adalah data contoh; `prototypeStorage.ts` menyimpan aksi di `localStorage`, bukan backend. Jangan menggambarkan penyimpanan ini sebagai integrasi layanan, dan jangan menciptakan status atau aturan bisnis baru tanpa dukungan desain atau instruksi.
- `surveySelection.ts` menyimpan pemilihan mode individual/bulk, sanitasi ID, dan penentuan varian eksposur. Alur survey berada di `PembinaanGadaiSurveyPage.vue`; data tersimpan dapat dilihat pada riwayat detail, tetapi status daftar nasabah masih data contoh. Jangan menganggap penyimpanan lokal sebagai persetujuan atasan.
- Persetujuan menggunakan `/persetujuan-pembinaan-gadai` dan halaman detail bersama; daftar dan filter memakai `PembinaanGadaiListPage.vue`, sedangkan keputusan contoh tersimpan di `approvalStorage.ts` melalui `localStorage`. Data survey yang disimpan tersedia pada riwayat detail; hasil keputusan belum terhubung ke backend. Survey baru mengembalikan nasabah ke daftar yang menunggu keputusan.
- Daftar penerimaan delegasi berada di `/delegasi-pembinaan-gadai` dan memakai tabel serta filter bersama. Daftar menampilkan data contoh dan delegasi tersimpan dalam cakupan role pengguna; `delegationStorage.ts` memprioritaskan delegasi yang disimpan saat ID sama. Data contoh tidak ditulis ke localStorage. Filter Outlet pada halaman ini dapat dipilih oleh Penaksir/Pengelola Unit sesuai Figma. Simulasi ini memakai `localStorage`, bukan otorisasi backend.
- Tombol Proses Survey pada action bar membuka survey individual bila tepat satu nasabah dipilih; bila lebih dari satu, tampilkan konfirmasi bulk dan nonaktifkan aksi survey pada tiap baris.
- Survey memakai varian eksposur tinggi mulai **Rp3 miliar**, ditentukan oleh `isHighExposure` di `highExposureSurvey.ts`. Varian tersebut menambah tahap kondisi usaha dan foto kunjungan; data contoh `PG-000002` menyediakan akses ke varian ini. Bulk survey mengikuti rancangan tersendiri dengan tiga tahap (aktivitas pembinaan, kondisi agunan, dan catatan), termasuk saat pilihan mencakup kedua kategori eksposur. Tahap kondisi usaha dan foto digunakan pada survey individual eksposur tinggi.

## Pemeriksaan sebelum selesai

1. Bandingkan hasil render dengan Figma untuk seluruh keadaan yang diubah, termasuk modal dan breakpoint yang relevan.
2. Uji navigasi, validasi, kembali ke formulir, pemilihan baris, dan penyimpanan sesuai alur yang disentuh.
3. Jalankan `pnpm type-check`, `pnpm test`, dan `pnpm build`. Laporkan kegagalan atau keterbatasan yang masih ada secara jelas; jangan menyatakan seluruh desain sudah cocok hanya berdasarkan build atau unit test.


## Riwayat Pembinaan Gadai

- Menu riwayat beranda mengikuti `homeMenu` pada `usePembinaanRole.ts`. Rute `/riwayat-pembinaan-gadai` memakai `PembinaanGadaiListPage.vue`; detail berada di `/riwayat-pembinaan-gadai/detail/:caseId` dan memakai `PembinaanGadaiDetailPage.vue`. Pertahankan parameter role saat navigasi.
- Daftar riwayat hanya menampilkan nasabah berstatus `Sudah Dibina`, serta memakai filter status, CIF dan lokasi, `RowsPerPage`, `GTablePagination`, `CoachingStatus`, serta `GButton`; tidak memakai checkbox atau action bar survey. Pada contoh Figma, Penaksir dapat memilih Outlet, sedangkan Pengelola Outlet terikat pada outletnya.
- `HistoryDetailDialog.vue` memakai `GModalBottomSheet` dan mendukung detail pembinaan, foto serta tabel pemeriksaan barang jaminan. Contoh pemeriksaan pada riwayat nasabah `PG-000003` adalah data simulasi; jenis aktivitas tidak ditentukan oleh batas eksposur. Data survey lokal hanya ditampilkan sebagai survey tersimpan.


## Struktur modul Pembinaan Gadai

`src/views/pembinaan-gadai/` dikelompokkan berdasarkan fitur: `daftar/`, `detail/`, `survey/`, `delegasi/`, `persetujuan/`, dan `pengajuan/`. Folder `shared/` menyimpan komponen, data prototype, penyimpanan lokal, composable role, dan gaya tabel yang dipakai lintas fitur. Alur pengajuan lama beserta langkahnya berada di `pengajuan/`; komponen pengajuan yang sudah diekspor tetap di `src/components/modules/pembinaan-gadai/`. Tempatkan kode baru pada fitur pemiliknya; pindahkan ke `shared/` hanya jika dipakai beberapa fitur. Rute publik dan nama localStorage tidak berubah akibat reorganisasi ini.

### Survey Pengelola Agunan

- `survey/PembinaanGadaiSurveyEntry.vue` memilih survey berdasarkan `usePembinaanRole`: Pengelola Agunan menggunakan `CollateralInspectionSurveyPage.vue`; role lain tetap menggunakan survey pembinaan biasa. `SurveyCustomerProfile.vue` dan `survey-layout.scss` dipakai bersama.
- Survey Pengelola Agunan mengikuti Figma: profil nasabah, pemeriksaan lokasi tiap barang jaminan melalui `GModalBottomSheet`, kesesuaian isi, lalu catatan. Hasil disimpan per nasabah sebagai `pembinaan-pemeriksaan:<id>` dan dapat dibuka di detail riwayat, tanpa menimpa data survey pembinaan biasa.
- Figma yang dirujuk menunjukkan survey individual; untuk bulk, prototype melewati profil individual, menampilkan seluruh barang jaminan dari nasabah terpilih, dan menyimpan barang masing-masing nasabah secara terpisah dengan kesesuaian dan catatan bersama. Ini adalah asumsi prototype, bukan aturan backend.

### Keputusan persetujuan

- `persetujuan/ApprovalDecisionDialogs.vue` digunakan bersama oleh daftar dan detail persetujuan untuk konfirmasi, penyimpanan keputusan prototype, dan pesan berhasil. Halaman detail menggunakan action bar `SprintModuleShell` untuk Tolak dan Setujui; setelah keputusan disimpan dan pesan ditutup, pengguna kembali ke daftar persetujuan.

### Tabel riwayat pembinaan

- Tabel riwayat mengikuti Figma node `103:18691`: total pinjaman, total yang sudah dibina, status, catatan terakhir, dan aksi. Pengurutan nominal berlaku untuk masing-masing kolom; aksi tetap terlihat saat scroll horizontal.
- Sesuai instruksi sebelumnya, daftar riwayat tetap hanya berisi nasabah berstatus sudah dibina. Data contoh menganggap seluruh pinjaman nasabah tersebut sudah dibina. Catatan menggunakan hasil Catatan Pembinaan dari survey atau catatan pemeriksaan agunan terbaru berdasarkan `savedAt` bila tersedia. Jika belum ada hasil, gunakan data contoh yang sesuai rekomendasi dan sama dengan dialog detail; survey lama tanpa waktu penyimpanan tidak memiliki urutan waktu yang pasti.

### Tabel penerimaan delegasi

- Tabel penerimaan delegasi menggunakan ukuran kolom, checkbox 24 px, dan ikon pengurutan Figma node `220:18938`. Kolom aksi tetap memakai dua tombol Kitvue sesuai instruksi pengguna: Lihat Detail dan Proses Survey untuk Penaksir dan Pengelola Agunan; Pemimpin Cabang tidak memiliki checkbox bulk atau aksi sesuai matriks role.
- Data contoh penerimaan delegasi ditampilkan melalui `delegationForDisplay`; data delegasi yang disimpan pengguna tetap diprioritaskan. Lebar tabel menyesuaikan checkbox dan kolom aksi yang tersedia pada role.

- Pemberi disposisi disimpan sebagai `NIK - Nama Pegawai` menggunakan `nik` atau `nip` dan `namaLengkap` sesi. Data lama yang tidak menyimpan identitas lengkap ditampilkan menggunakan identitas dummy yang bervariasi dan stabil berdasarkan ID nasabah.
