export type PembinaanCase = {
  id: string
  cif: string
  dueDate: string
  recommendation: string
  name: string
  phone: string
  loanCount: number
  totalExposure: number
  coachingStatus: 'Sudah Dibina' | 'Belum Dibina'
  lastCoachingDate: string
  outlet: 'pasar-senen' | 'atrium'
}

const seedCases: Array<Omit<PembinaanCase, 'id' | 'coachingStatus' | 'lastCoachingDate' | 'outlet' | 'totalExposure'>> = [
  { cif: '1024 741 121', dueDate: '20 Agu 2026', recommendation: 'Potensi Minta Tambah', name: 'Annisa Delistya', phone: '0813 8973 9100', loanCount: 1 },
  { cif: '1018 5178 09', dueDate: '20 Agu 2026', recommendation: 'Potensi Perpanjangan', name: 'Anastasya Delistya', phone: '0813 8973 9200', loanCount: 2 },
  { cif: '1024 7411 21', dueDate: '20 Agu 2026', recommendation: 'Potensi Cicil Gadai', name: 'Cindyo Delistya', phone: '0813 8918 9200', loanCount: 3 },
  { cif: '1018 5178 09', dueDate: '20 Agu 2026', recommendation: 'Potensi Cicil Sebagian', name: 'Yunita Rustania', phone: '0813 8973 9123', loanCount: 4 },
  { cif: '1024 7411 21', dueDate: '20 Agu 2026', recommendation: 'Lelang', name: 'Vira Kristianingrum', phone: '0816 8973 9201', loanCount: 1 },
  { cif: '1018 5178 09', dueDate: '20 Agu 2026', recommendation: 'Potensi Pelunasan Tebus Gadai', name: 'Amanda Saviera', phone: '0813 8973 9908', loanCount: 2 },
  { cif: '1024 7411 21', dueDate: '20 Agu 2026', recommendation: 'Gadai Ulang Restrukturisasi', name: 'Devia Anggraeni', phone: '0813 8973 9761', loanCount: 3 },
  { cif: '1018 5178 09', dueDate: '20 Agu 2026', recommendation: 'Potensi Minta Tambah', name: 'Nabila Widisaputri', phone: '0813 8973 9765', loanCount: 4 },
  { cif: '1024 7411 21', dueDate: '20 Agu 2026', recommendation: 'Potensi Perpanjangan', name: 'Neraca Cinta', phone: '0813 8973 9998', loanCount: 1 },
  { cif: '1018 5178 09', dueDate: '20 Agu 2026', recommendation: 'Potensi Cicil Gadai', name: 'Aidil Arief Aris', phone: '0813 8973 9809', loanCount: 1 },
]

// Nominal disusun agar kedua varian tersedia di setiap outlet, termasuk batas Rp3 miliar.
const seedExposures = [321_000_000, 3_200_000_000, 4_500_000_000, 1_750_000_000, 85_000_000, 2_999_000_000, 600_000_000, 1_200_000_000, 3_000_000_000, 6_750_000_000]

export const pembinaanCases: PembinaanCase[] = Array.from({ length: 200 }, (_, index) => ({
  ...seedCases[index % seedCases.length],
  id: `PG-${String(index + 1).padStart(6, '0')}`,
  totalExposure: seedExposures[index % seedExposures.length]!,
  coachingStatus: index % 2 === 0 ? 'Sudah Dibina' : 'Belum Dibina',
  lastCoachingDate: index % 2 === 0 ? '08 Jul 2026' : '-',
  outlet: index < 10 || index % 4 < 2 ? 'pasar-senen' : 'atrium',
}))

const creditTypes = ['Jatuh Tempo dalam 14 Hari', 'Sudah Jatuh Tempo dan Belum Cut Off', 'Sudah Cut Off']
export const creditTypeFor = (row: PembinaanCase) => creditTypes[(Number(row.id.slice(-6)) - 1) % creditTypes.length]!

export const activeLoanRows = [
  ['1234 5678 9012 3456', 'Potensi Minta Tambah', '20 Agu 2026', '1 - Lancar', 'Rp3.000.000'],
  ['1234 5678 9012 3456', 'Potensi Perpanjangan', '20 Agu 2026', '2 - DPK', 'Rp5.000.000'],
  ['1234 5678 9012 3456', 'Potensi Cicil Gadai', '20 Agu 2026', '3 - Kurang Lancar', 'Rp8.000.000'],
  ['1234 5678 9012 3456', 'Potensi Cicil Sebagian', '20 Agu 2026', '4 - Diragukan', 'Rp10.000.000'],
  ['1234 5678 9012 3456', 'Lelang', '20 Agu 2026', '5 - Macet', 'Rp15.000.000'],
  ['1234 5678 9012 3456', 'Potensi Pelunasan Tebus Gadai', '20 Agu 2026', '1 - Lancar', 'Rp20.000.000'],
  ['1234 5678 9012 3456', 'Gadai Ulang Restrukturisasi', '20 Agu 2026', '2 - DPK', 'Rp30.000.000'],
  ['1234 5678 9012 3456', 'Potensi Minta Tambah', '20 Agu 2026', '3 - Kurang Lancar', 'Rp50.000.000'],
  ['1234 5678 9012 3456', 'Potensi Perpanjangan', '20 Agu 2026', '4 - Diragukan', 'Rp80.000.000'],
  ['1234 5678 9012 3456', 'Potensi Cicil Gadai', '20 Agu 2026', '5 - Macet', 'Rp100.000.000'],
]

// Angka berikut adalah data simulasi, dibagi per kredit agar total antarhalaman cocok.
export const formatRupiah = (value: number, spaced = false) => `Rp${spaced ? ' ' : ''}${value.toLocaleString('id-ID')}`

function shareAmount(total: number, count: number, index: number) {
  const base = Math.floor(total / count)
  return base + (index < total % count ? 1 : 0)
}

export function loansFor(row: PembinaanCase) {
  const appraisal = Math.round(row.totalExposure * 1.25)
  const potential = Math.round(row.totalExposure * 0.1)
  return activeLoanRows.slice(0, row.loanCount).map((loan, index) => ({
    number: `${row.id.slice(-6)} ${String(index + 1).padStart(4, '0')}`,
    recommendation: loan[1]!,
    dueDate: loan[2]!,
    collectibility: loan[3]!,
    amount: shareAmount(row.totalExposure, row.loanCount, index),
    appraisal: shareAmount(appraisal, row.loanCount, index),
    potential: shareAmount(potential, row.loanCount, index),
    creditType: creditTypes[index % creditTypes.length]!,
  }))
}

export const totalAppraisalFor = (row: PembinaanCase) => Math.round(row.totalExposure * 1.25)
export const potentialFor = (row: PembinaanCase) => Math.round(row.totalExposure * 0.1)
