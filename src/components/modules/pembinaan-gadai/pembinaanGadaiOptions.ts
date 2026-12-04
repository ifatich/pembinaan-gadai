import type { PembinaanGadaiOption } from '@/views/pembinaan-gadai/pengajuan/pembinaanGadaiFlow'

export const makePembinaanGadaiOptions = (labels: string[]): PembinaanGadaiOption[] => (
  labels.map((label) => ({ value: label, label }))
)

export const nasabahTypeOptions = makePembinaanGadaiOptions(['Perorangan', 'Badan Usaha'])
export const purposeOptions = makePembinaanGadaiOptions(['Produktif', 'Konsumtif'])
export const productiveTransactionOptions = makePembinaanGadaiOptions(['Usaha / Modal Kerja', 'Investasi'])
export const consumptiveTransactionOptions = makePembinaanGadaiOptions([
  'Pembelian Kendaraan',
  'Ibadah Haji',
  'Pembelian Barang / Jasa',
  'Wisata Rohani',
  'Hajatan / Upacara',
  'Biaya Pendidikan',
  'Lain-Lain',
])
export const employmentOptions = makePembinaanGadaiOptions([
  'Wirausaha/Pedagang',
  'Pensiunan',
  'Karyawan Swasta',
  'Wiraswasta',
  'Karyawan BUMN',
  'Karyawan BUMD',
  'Biarawati',
  'Peneliti',
  'Tentara Nasional Indonesia',
  'Kepolisian RI (POLRI)',
  'Perdagangan',
  'Peternak',
  'Industri',
  'Konstruksi/Engineering',
  'Transportasi',
  'Mengurus Rumah Tangga',
  'Karyawan Honorer',
  'Buruh Harian Lepas',
  'Buruh Tani/Perkebunan',
  'Buruh Nelayan/Perikanan',
  'Petani/Pekebun',
  'Buruh Peternakan',
])
export const rubricOptions = makePembinaanGadaiOptions([
  'Kendaraan',
  'Barang Elektronik',
  'Barang Gudang',
  'Barang Kantong',
  'Surat Berharga',
  'Barang Persediaan',
  'Efek',
])
export const tariffOptions = makePembinaanGadaiOptions([
  'Sewa Modal Harian',
  'Sewa Modal Harian Per 10 Hari',
  'Sewa Modal Harian Per 15 Hari',
])
export const productOptions = makePembinaanGadaiOptions(['Gadai KCA'])
export const durationOptions = makePembinaanGadaiOptions(['120 Hari'])
export const ownerOptions = makePembinaanGadaiOptions(['Diri sendiri', 'Beneficial Owner'])
export const tariffChangeOptions = [
  { text: 'Iya', value: 'Iya' },
  { text: 'Tidak', value: 'Tidak' },
]
export const rahinTypeOptions = makePembinaanGadaiOptions(['Perorangan', 'Badan Usaha'])
export const identityOptions = makePembinaanGadaiOptions(['KTP', 'Paspor'])
export const relationshipOptions = makePembinaanGadaiOptions([
  'Suami / Istri',
  'Orang Tua/Anak',
  'Kakak/Adik',
  'Majikan/Karyawan',
  'Lainnya',
])
export const genderOptions = makePembinaanGadaiOptions(['Laki-Laki', 'Perempuan'])
export const educationOptions = makePembinaanGadaiOptions([
  'SMP',
  'SMA',
  'D1',
  'D2',
  'D3 / Akademi',
  'S1',
  'S2',
  'S3',
  'Tidak Sekolah',
])
export const maritalOptions = makePembinaanGadaiOptions(['Janda', 'Duda', 'Belum Menikah', 'Menikah'])
export const populationOptions = makePembinaanGadaiOptions(['Penduduk', 'Bukan Penduduk'])
export const fundOptions = makePembinaanGadaiOptions(['Gaji', 'Hasil Usaha', 'Pinjaman', 'Hasil Investasi', 'Hibah', 'Warisan'])
export const incomeOptions = makePembinaanGadaiOptions([
  '1 - 3 Juta',
  '3 - 5 Juta',
  '5 - 10 Juta',
  '10 - 20 Juta',
  '20 - 50 Juta',
  '> 50 Juta',
])
export const validityOptions = makePembinaanGadaiOptions(['Seumur Hidup', 'Sampai Dengan'])
export const nationalityOptions = makePembinaanGadaiOptions(['WNI', 'WNA'])
export const provinceOptions = makePembinaanGadaiOptions(['Aceh', 'Bali', 'Banten', 'Bengkulu', 'DI Yogyakarta', 'DKI Jakarta'])
export const cityOptions = makePembinaanGadaiOptions([
  'Jakarta Barat',
  'Jakarta Pusat',
  'Jakarta Selatan',
  'Jakarta Timur',
  'Jakarta Utara',
])
export const districtOptions = makePembinaanGadaiOptions(['Cempaka Putih', 'Johar Baru', 'Kemayoran', 'Menteng', 'Senen'])
export const subdistrictOptions = makePembinaanGadaiOptions(['Cikini', 'Gondangdia', 'Kebon Sirih', 'Pegangsaan'])

export const purposeTransactionOptions = [
  ...productiveTransactionOptions,
  ...consumptiveTransactionOptions,
]
