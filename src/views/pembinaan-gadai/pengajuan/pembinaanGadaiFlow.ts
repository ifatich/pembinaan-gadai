import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { ReadonlyInfoItem } from '@/components/modules/pembinaan-gadai'

export type PembinaanGadaiOption = { value: string; label: string }

export interface PembinaanGadaiApplicationFields {
  tujuanPengajuan: string
  tujuanTransaksi: string
  pekerjaanTerkini: string
  rubrikMarhun: string
  skemaTarif: string
  produk: string
  jangkaWaktu: string
  beneficialOwner: string
  tipeRahin: string
  tipeIdentitas: string
  nikBeneficialOwner: string
  hubunganBeneficialOwner: string
  jenisKelamin: string
  pendidikan: string
  statusPerkawinan: string
  namaPasangan: string
  tanggalLahirPasangan: string
  tanggungan: string
  handphone: string
  telepon: string
  email: string
  npwp: string
  tipeKependudukan: string
  kewarganegaraan: string
  sumberDana: string
  agama: string
  penghasilan: string
  pekerjaanBeneficialOwner: string
  kodePos: string
  provinsi: string
  kota: string
  kecamatan: string
  kelurahan: string
  rt: string
  rw: string
  alamat: string
  alamatSaatIni: string
  kodePosSaatIni: string
  provinsiSaatIni: string
  kotaSaatIni: string
  kecamatanSaatIni: string
  kelurahanSaatIni: string
  rtSaatIni: string
  rwSaatIni: string
  namaBeneficialOwner: string
  namaIbu: string
  tempatLahir: string
  tanggalLahir: string
  masaBerlaku: string
  masaBerlakuDate: string
}

export interface NasabahFields {
  tipeNasabah: string
  nik: string
}

export interface PembinaanGadaiCustomerSummary {
  status: string
  cif: string
  name: string
  rating: string
  nik: string
  birthDate: string
  dukcapil: string
  motherName: string
  gender: string
  address: string
  phone: string
  branch: string
  postalCode: string
  kelurahan: string
  kecamatan: string
  province: string
  city: string
  rt: string
  rw: string
}

export interface PembinaanGadaiCollateral {
  rubric: string
  collateralType: string
  partner: string
  brand: string
  denomination: string
  pieces: number
  karat: string
  estimatedValue: number
  description: string
  photos: string[]
}

export interface PembinaanGadaiFlowContext {
  steps: string[]
  fields: Ref<PembinaanGadaiApplicationFields>
  fieldsNasabah: Ref<NasabahFields>
  customerSearchResults: Ref<PembinaanGadaiCustomerSummary[]>
  selectedCustomer: Ref<PembinaanGadaiCustomerSummary | null>
  collaterals: Ref<PembinaanGadaiCollateral[]>
  loanAmount: Ref<string>
  tariffChange: Ref<string>
  tariffRate: Ref<string>
  isCalculated: Ref<boolean>
  isMobile: ComputedRef<boolean>
  isSubmitted: Ref<boolean>
  isInformasiPembinaanGadaiOpen: Ref<boolean>
  isBeneficialOwnerOpen: Ref<boolean>
  isInformasiNasabahOpen: Ref<boolean>
  isNasabahInquired: Ref<boolean>
  isNasabahSearchSubmitted: Ref<boolean>
  isNasabahSelected: Ref<boolean>
  purposeOptions: PembinaanGadaiOption[]
  purposeTransactionOptions: ComputedRef<PembinaanGadaiOption[]>
  employmentOptions: PembinaanGadaiOption[]
  rubricOptions: PembinaanGadaiOption[]
  tariffOptions: PembinaanGadaiOption[]
  productOptions: PembinaanGadaiOption[]
  durationOptions: ComputedRef<PembinaanGadaiOption[]>
  ownerOptions: PembinaanGadaiOption[]
  rahinTypeOptions: PembinaanGadaiOption[]
  identityOptions: PembinaanGadaiOption[]
  relationshipOptions: PembinaanGadaiOption[]
  genderOptions: PembinaanGadaiOption[]
  educationOptions: PembinaanGadaiOption[]
  maritalOptions: PembinaanGadaiOption[]
  populationOptions: PembinaanGadaiOption[]
  fundOptions: PembinaanGadaiOption[]
  incomeOptions: PembinaanGadaiOption[]
  validityOptions: PembinaanGadaiOption[]
  nationalityOptions: PembinaanGadaiOption[]
  provinceOptions: PembinaanGadaiOption[]
  cityOptions: PembinaanGadaiOption[]
  districtOptions: PembinaanGadaiOption[]
  subdistrictOptions: PembinaanGadaiOption[]
  nasabahTypeOptions: PembinaanGadaiOption[]
  isOwnerResultsVisible: Ref<boolean>
  ownerMatchFound: Ref<boolean>
  isOwnerDetailsVisible: Ref<boolean>
  isExistingBeneficialOwnerSelected: Ref<boolean>
  isOwnerDataConfirmed: Ref<boolean>
  isOwnerAddressSame: Ref<boolean>
  showOwnerNotFoundModal: Ref<boolean>
  dukcapilStatus: Ref<'idle' | 'success' | 'failed'>
  ownerAge: ComputedRef<number | null>
  isRtValid: ComputedRef<boolean>
  isRwValid: ComputedRef<boolean>
  akadItems: ComputedRef<ReadonlyInfoItem[]>
  searchNasabah: () => void
  searchBeneficialOwner: () => void
  continueToAddBeneficialOwner: () => void
  openBeneficialOwnerDetail: () => Promise<void>
  checkDukcapil: () => void
}

export const pembinaanGadaiFlowKey: InjectionKey<PembinaanGadaiFlowContext> = Symbol('pembinaan-gadai-flow')
