export const isHighExposure = (amount: number) => amount >= 3_000_000_000

export const businessSections = [
  { key: 'economy', title: 'Keadaan Usaha / Ekonomi', prompt: 'Pilih keadaan usaha / ekonomi berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:', options: ['Usaha / Ekonomi tidak baik dengan indikasi tidak ada pemasukan atau usaha bangkrut', 'Usaha / Ekonomi kurang stabil dengan indikasi kondisi usaha mulai turun', 'Usaha / Ekonomi masih berjalan dengan normal sesuai awal permohonan kredit', 'Usaha / Ekonomi meningkat (terjadi penambahan omset, penghasilan, dan cashflow)'] },
  { key: 'workforce', title: 'Aspek Sumber Daya Manusia', prompt: 'Pilih keadaan sumber daya manusia pada usaha Nasabah berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:', options: ['Usaha memiliki karyawan > 2 orang', 'Usaha memiliki karyawan 1-2 orang', 'Usaha belum memiliki karyawan'] },
  { key: 'development', title: 'Aspek Pengembangan dan Tujuan', prompt: 'Pilih pengembangan usaha Nasabah berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:', options: ['Jumlah tempat usaha telah bertambah, lebih dari satu tempat', 'Jumlah tempat usaha masih sama saat pencairan kredit'] },
  { key: 'marketing', title: 'Aspek Pemasaran', prompt: 'Pilih cara pemasaran usaha Nasabah berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:', options: ['Usaha telah berjualan melalui online', 'Usaha berjualan secara konvensional'] },
  { key: 'legal', title: 'Aspek Legalitas', prompt: 'Pilih legalitas usaha Nasabah berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:', options: ['Memiliki Sertifikat Halal / Haki', 'Memiliki PIRT / BPOM', 'Memiliki SITU SIUP', 'Memiliki NIB'] },
] as const

export type BusinessKey = typeof businessSections[number]['key']
export const photoFields = [
  { key: 'customer', label: 'Foto Nasabah' },
  { key: 'collateral', label: 'Foto Barang Jaminan Tampak Depan' },
  { key: 'business', label: 'Foto Tempat Usaha' },
] as const
export type PhotoKey = typeof photoFields[number]['key']
