<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GTablePagination } from '@/components'
import RowsPerPage from '../shared/components/RowsPerPage.vue'
import { creditTypeFor, formatRupiah, potentialFor, totalAppraisalFor, type PembinaanCase } from '../shared/data/prototypeData'
import sortIcon from '@/assets/figma/pembinaan-gadai-sort.svg'
import refreshIcon from '@/assets/figma/pembinaan-gadai-refresh.svg'
import '../shared/styles/table-scroll.css'

const props = defineProps<{ customers: PembinaanCase[] }>()
const rowsPerPage = ref(10)
const page = ref(1)
const ascending = ref(true)
const lastUpdated = ref('10/08/2026, 10.00 AM')
function refreshList() {
  const now = new Date()
  lastUpdated.value = `${now.toLocaleDateString('en-GB')}, ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(':', '.')}`
}
const months: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5, Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11 }
function dateValue(value: string) {
  const [day, month, year] = value.split(' ')
  return Date.UTC(Number(year), months[month ?? ''] ?? 0, Number(day))
}
const sorted = computed(() => [...props.customers].sort((a, b) => (dateValue(a.dueDate) - dateValue(b.dueDate)) * (ascending.value ? 1 : -1)))
const pageRows = computed(() => sorted.value.slice((page.value - 1) * rowsPerPage.value, page.value * rowsPerPage.value))
watch([rowsPerPage, () => props.customers.length], () => { page.value = 1 })
</script>

<template>
  <div class="bulk-customers">
    <h2>Daftar Nasabah Terpilih</h2>
    <div class="bulk-customers__toolbar"><div class="bulk-customers__updated"><span>Last updated on {{ lastUpdated }}</span><button type="button" aria-label="Perbarui daftar nasabah terpilih" @click="refreshList"><img :src="refreshIcon" alt="" width="16" height="16"></button></div><RowsPerPage v-model="rowsPerPage" label="Jumlah baris nasabah terpilih per halaman" /></div>
    <div class="bulk-customers__scroll pg-horizontal-scroll" role="region" aria-label="Tabel nasabah terpilih" tabindex="0">
      <table>
        <colgroup><col style="width:67px"><col style="width:160px"><col style="width:200px"><col style="width:217px"><col style="width:255px"><col style="width:216px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:200px"><col style="width:217px"><col style="width:240px"><col style="width:210px"></colgroup>
        <thead><tr><th>No</th><th>CIF</th><th :aria-sort="ascending ? 'ascending' : 'descending'"><button type="button" class="bulk-customers__sort" @click="ascending = !ascending">Tanggal Jatuh Tempo Terdekat <img :src="sortIcon" alt="" width="16" height="16"></button></th><th>Rekomendasi Pembinaan</th><th>Nama Nasabah</th><th>No. Handphone</th><th>Jumlah Nomor Kredit</th><th>Outlet</th><th>Total Uang Pinjaman</th><th>Total Taksiran</th><th>Potensi Minta Tambah</th><th>Jenis Kredit</th><th>Tanggal Pembinaan Terakhir</th></tr></thead>
        <tbody><tr v-for="(customer, index) in pageRows" :key="customer.id"><td>{{ (page - 1) * rowsPerPage + index + 1 }}</td><td>{{ customer.cif }}</td><td>{{ customer.dueDate }}</td><td>{{ customer.recommendation }}</td><td>{{ customer.name }}</td><td>{{ customer.phone }}</td><td>{{ customer.loanCount }}</td><td>{{ customer.outlet === 'atrium' ? 'UPC Atrium Senen' : '12300 - CP Pasar Senen' }}</td><td>{{ formatRupiah(customer.totalExposure, true) }}</td><td>{{ formatRupiah(totalAppraisalFor(customer), true) }}</td><td>{{ formatRupiah(potentialFor(customer), true) }}</td><td>{{ creditTypeFor(customer) }}</td><td>{{ customer.lastCoachingDate }}</td></tr><tr v-if="!pageRows.length"><td colspan="13">Tidak ada nasabah yang dipilih.</td></tr></tbody>
      </table>
    </div>
    <div class="bulk-customers__footer"><span>Menampilkan {{ customers.length ? (page - 1) * rowsPerPage + 1 : 0 }} sampai {{ Math.min(page * rowsPerPage, customers.length) }} dari {{ customers.length }} baris</span><GTablePagination v-model="page" :total-rows="customers.length" :per-page="rowsPerPage" /></div>
  </div>
</template>

<style scoped>
.bulk-customers { padding:0 24px; }
.bulk-customers h2 { margin:0 0 16px; font-size:20px; line-height:30px; font-weight:var(--g-kit-font-weight-bold); }
.bulk-customers__toolbar { display:flex; justify-content:space-between; gap:12px; margin-bottom:16px; }
.bulk-customers__updated { display:flex; align-items:center; gap:4px; color:var(--g-kit-black-50); font-size:14px; line-height:20px; }
.bulk-customers__updated button { display:grid; place-items:center; padding:0; border:0; background:transparent; }
.bulk-customers__scroll { overflow:auto; border:1px solid var(--g-kit-black-20); border-radius:6px; }
.bulk-customers table { width:2582px; table-layout:fixed; border-collapse:separate; border-spacing:0; font-size:14px; color:var(--g-kit-black-80); }
.bulk-customers th,.bulk-customers td { padding:8px 16px; border-right:1px solid var(--g-kit-black-20); border-bottom:1px solid var(--g-kit-black-20); line-height:20px; }
.bulk-customers th { height:76px; background:var(--g-kit-lime-50); color:var(--g-kit-white); font-weight:var(--g-kit-font-weight-bold); }
.bulk-customers td { height:68px; background:var(--g-kit-white); font-weight:var(--g-kit-font-weight-normal); }
.bulk-customers tbody tr:nth-child(even) td { background:var(--g-kit-black-10); }
.bulk-customers tbody tr:last-child td { border-bottom:0; }
.bulk-customers__sort { display:flex; align-items:center; gap:8px; padding:0; border:0; background:transparent; color:inherit; font:inherit; text-align:left; }
.bulk-customers__sort img { flex:none; }
.bulk-customers__footer { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-top:16px; font-size:14px; }
@media(max-width:767px) { .bulk-customers { padding:0 16px; } .bulk-customers__toolbar,.bulk-customers__footer { flex-wrap:wrap; } }
</style>
