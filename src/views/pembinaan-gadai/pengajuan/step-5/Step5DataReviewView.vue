<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { GImageView, GTable } from '@/components'
import ModuleSectionCard from '@/components/shared/card/ModuleSectionCard.vue'
import { PembinaanGadaiReadonlyInfoGrid, type ReadonlyInfoItem } from '@/components/modules/pembinaan-gadai'
import {
  calculateGadaiLoan,
  getGadaiLoanTier,
} from '@/utils/gadaiLoanCalculation'
import { pembinaanGadaiFlowKey } from '../pembinaanGadaiFlow'

const flow = inject(pembinaanGadaiFlowKey)
if (!flow) throw new Error('PembinaanGadai flow context is unavailable')

const applicationOpen = ref(true)
const customerOpen = ref(true)
const collateralOpen = ref(true)
const facilityOpen = ref(true)

const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID').format(value)
const displayValue = (value: string | undefined) => value?.trim() || '-'
const loanAmountValue = computed(() => Number(flow.loanAmount.value.replace(/\D/g, '')) || 0)
const totalEstimatedValue = computed(() => flow.collaterals.value.reduce(
  (total, collateral) => total + collateral.estimatedValue,
  0,
))
const tariffPeriod = computed(() => (
  flow.fields.value.skemaTarif?.includes('10 Hari') ? 'Per 10 Hari' : 'Per 15 Hari'
))
const selectedTier = computed(() => getGadaiLoanTier(loanAmountValue.value))
const tariffRate = computed(() => flow.tariffChange.value === 'Iya'
  ? Number(flow.tariffRate.value.replace(',', '.'))
  : selectedTier.value?.tariffRate ?? 1.2)
const loanDurationDays = computed(() => Number.parseInt(flow.fields.value.jangkaWaktu, 10))
const loanCalculation = computed(() => {
  const result = calculateGadaiLoan(
    loanAmountValue.value,
    totalEstimatedValue.value,
    tariffRate.value,
    loanDurationDays.value,
  )

  return result && loanAmountValue.value <= result.loanLimit ? result : undefined
})
const formatAmount = (value: number) => `Rp${formatCurrency(value)}`
const amountOrAutomatic = (value: number | undefined) => (
  value === undefined ? 'Terisi otomatis' : formatAmount(value)
)
const fixedTariff = computed(() => selectedTier.value
  ? `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(selectedTier.value.tariffRate)}% ${tariffPeriod.value}`
  : 'Terisi otomatis')
const specialTariff = computed(() => flow.tariffChange.value === 'Iya'
  ? `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(tariffRate.value)}% ${tariffPeriod.value}`
  : '-')
const creditDate = computed(() => flow.akadItems.value.find((item) => item.label === 'Tanggal Kredit')?.value)
const dueDate = computed(() => flow.akadItems.value.find((item) => item.label === 'Tanggal Jatuh Tempo')?.value)
const auctionDate = computed(() => flow.akadItems.value.find((item) => item.label === 'Tanggal Lelang')?.value)

const applicationItems = computed<ReadonlyInfoItem[]>(() => [
  { label: 'Uang Pinjaman', value: loanAmountValue.value ? formatAmount(loanAmountValue.value) : 'Terisi otomatis' },
  { label: 'Produk', value: displayValue(flow.fields.value.produk) },
  { label: 'Jangka Waktu', value: displayValue(flow.fields.value.jangkaWaktu) },
  { label: 'Tanggal Kredit', value: displayValue(creditDate.value) },
  { label: 'Tanggal Jatuh Tempo', value: displayValue(dueDate.value) },
  { label: 'Tanggal Lelang', value: displayValue(auctionDate.value) },
])

const customerItems = computed<ReadonlyInfoItem[]>(() => [
  { label: 'CIF', value: displayValue(flow.selectedCustomer.value?.cif) },
  { label: 'Nomor Identitas', value: displayValue(flow.selectedCustomer.value?.nik) },
  { label: 'Nama Lengkap', value: displayValue(flow.selectedCustomer.value?.name) },
  { label: 'Nomor Handphone', value: displayValue(flow.selectedCustomer.value?.phone) },
])

const customerAddressItems = computed<ReadonlyInfoItem[]>(() => [
  { label: 'Kode Pos', value: displayValue(flow.selectedCustomer.value?.postalCode) },
  { label: 'Kelurahan', value: displayValue(flow.selectedCustomer.value?.kelurahan) },
  { label: 'Kecamatan', value: displayValue(flow.selectedCustomer.value?.kecamatan) },
  { label: 'Kota / Kabupaten', value: displayValue(flow.selectedCustomer.value?.city) },
  { label: 'Provinsi', value: displayValue(flow.selectedCustomer.value?.province) },
  { label: 'RT', value: displayValue(flow.selectedCustomer.value?.rt) },
  { label: 'RW', value: displayValue(flow.selectedCustomer.value?.rw) },
  { label: 'Alamat', value: displayValue(flow.selectedCustomer.value?.address) },
])

const facilityItems = computed<ReadonlyInfoItem[]>(() => [
  { label: 'Total Taksiran', value: formatAmount(totalEstimatedValue.value) },
  { label: 'Uang Pinjaman', value: loanAmountValue.value ? formatAmount(loanAmountValue.value) : 'Terisi otomatis' },
  { label: 'Tarif Fixed', value: fixedTariff.value },
  { label: 'Tarif Khusus', value: specialTariff.value },
  { label: 'Total Sewa Modal', value: amountOrAutomatic(loanCalculation.value?.totalRental) },
  { label: 'Biaya Administrasi', value: amountOrAutomatic(loanCalculation.value?.administrationFee) },
  { label: 'Biaya Asuransi', value: amountOrAutomatic(loanCalculation.value?.premiumFee) },
  { label: 'Diterima Nasabah', value: amountOrAutomatic(loanCalculation.value?.receivedAmount) },
])

const collateralColumns = [
  { key: 'rubric', label: 'Rubrik' },
  { key: 'collateralType', label: 'Tipe Jaminan' },
  { key: 'detail', label: 'Detail Jaminan' },
  { key: 'photos', label: 'Foto Jaminan' },
  { key: 'estimatedValue', label: 'Taksiran' },
]

const collateralRows = computed(() => flow.collaterals.value.map((collateral, index) => ({
  id: `${index}-${collateral.brand}`,
  rubric: collateral.rubric,
  collateralType: collateral.collateralType,
  detail: '',
  photos: collateral.photos,
  estimatedValue: collateral.estimatedValue,
  collateral,
})))

const photosStartingAt = (photos: string[], startIndex: number) => [
  ...photos.slice(startIndex),
  ...photos.slice(0, startIndex),
]
</script>

<template>
  <div class="form-content pembinaan-gadai-review-content">
    <div class="form-card pembinaan-gadai-review-card">
      <ModuleSectionCard title="Data Pengajuan" v-model="applicationOpen">
        <PembinaanGadaiReadonlyInfoGrid
          variant="review"
          :items="applicationItems"
        />
      </ModuleSectionCard>

      <ModuleSectionCard title="Data Nasabah" v-model="customerOpen">
        <div class="pembinaan-gadai-review-group">
          <PembinaanGadaiReadonlyInfoGrid
            title="Informasi Nasabah"
            variant="review"
            :items="customerItems"
          />
          <hr class="pembinaan-gadai-review-divider">
          <PembinaanGadaiReadonlyInfoGrid
            title="Alamat KTP"
            variant="review"
            :items="customerAddressItems"
          />
        </div>
      </ModuleSectionCard>

      <ModuleSectionCard title="Data Jaminan" v-model="collateralOpen">
        <div class="pembinaan-gadai-review-table-scroll">
          <GTable
            class="pembinaan-gadai-review-table"
            :data="collateralRows"
            :columns="collateralColumns"
            nodata-message="Tidak ada data yang ditampilkan."
          >
            <template #detail="{ item }">
              <span class="pembinaan-gadai-review-collateral-details">
                Mitra : {{ item.collateral.partner }}<br>
                Merek Emas : {{ item.collateral.brand }}<br>
                Denominasi : {{ item.collateral.denomination }} gram<br>
                Jumlah Keping : {{ item.collateral.pieces }} Pcs<br>
                Karat : {{ item.collateral.karat }}<br>
                Keterangan : {{ item.collateral.description }}
              </span>
            </template>
            <template #photos="{ item }">
              <div class="pembinaan-gadai-review-photos">
                <div
                  v-for="(photo, index) in item.photos.slice(0, 2)"
                  :key="`${item.id}-${index}`"
                  class="pembinaan-gadai-review-photo"
                >
                  <GImageView
                    :img-src="photo"
                    :images="photosStartingAt(item.photos, index)"
                    img-alt="Foto barang jaminan"
                    aspect-ratio="1:1"
                    :width="81"
                    :height="81"
                    fit="cover"
                    previewable
                  />
                  <span
                    v-if="index === 1 && item.photos.length > 2"
                    class="pembinaan-gadai-review-photo-count"
                  >
                    +{{ item.photos.length - 2 }}
                  </span>
                </div>
              </div>
            </template>
            <template #estimatedValue="{ value }">
              {{ formatAmount(value) }}
            </template>
          </GTable>
        </div>
      </ModuleSectionCard>

      <ModuleSectionCard title="Fasilitas Pinjaman" v-model="facilityOpen">
        <PembinaanGadaiReadonlyInfoGrid
          variant="review"
          :items="facilityItems"
        />
      </ModuleSectionCard>
    </div>
  </div>
</template>

<style scoped lang="scss">
.pembinaan-gadai-review-card {
  margin-bottom: 0;
}

.pembinaan-gadai-review-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pembinaan-gadai-review-divider {
  width: 100%;
  margin: 0;
  border: 0;
  border-top: 1px solid var(--g-kit-black-20, #eeeeef);
  opacity: 1;
}

.pembinaan-gadai-review-table-scroll {
  overflow-x: auto;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table) {
  width: 100%;
  min-width: 810px;
  margin: 0;
  border-color: var(--g-kit-black-20, #eeeeef);
  color: var(--g-kit-black-80, #252528);
  font-size: var(--g-kit-font-size-sigma, 14px);
  vertical-align: top;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table thead th) {
  padding: 12px;
  border-color: var(--g-kit-white, #ffffff);
  background-color: var(--g-kit-lime-50, #00ab4e);
  color: var(--g-kit-white, #ffffff);
  font-size: var(--g-kit-font-size-sigma, 14px);
  font-weight: var(--g-kit-font-weight-bold, 800);
  white-space: nowrap;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table tbody td) {
  min-height: 120px;
  padding: 12px;
  border-color: var(--g-kit-black-20, #eeeeef);
  line-height: var(--g-kit-line-height-sigma, 20px);
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table th:nth-child(1)) {
  min-width: 120px;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table th:nth-child(2)) {
  min-width: 110px;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table th:nth-child(3)) {
  min-width: 180px;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table th:nth-child(4)) {
  min-width: 140px;
}

.pembinaan-gadai-review-table-scroll :deep(.pembinaan-gadai-review-table th:nth-child(5)) {
  min-width: 110px;
  text-align: right;
}

.pembinaan-gadai-review-collateral-details {
  white-space: normal;
}

.pembinaan-gadai-review-photos {
  display: flex;
  gap: 8px;
}

.pembinaan-gadai-review-photo {
  position: relative;
  flex: 0 0 81px;
  width: 81px;
  height: 81px;
  overflow: hidden;
  border-radius: 8px;
  cursor: pointer;

  :deep(.image-view-title) {
    display: none;
  }

  :deep(.image-view) {
    display: block;
    width: 100%;
    height: 100%;
  }

  :deep(.image-container) {
    width: 100%;
    height: 100%;
    border-color: var(--g-kit-black-40, #bbbdc0);
    border-radius: 8px;
  }

  :deep(img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
  }
}

.pembinaan-gadai-review-photo-count {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background-color: rgb(0 0 0 / 50%);
  color: var(--g-kit-white, #ffffff);
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  pointer-events: none;
  border-radius: 8px;
  user-select: none;
}

@media (max-width: 767px) {
  .pembinaan-gadai-review-group {
    gap: 12px;
  }
}
</style>
