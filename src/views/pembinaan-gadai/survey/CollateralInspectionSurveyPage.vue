<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAlert, GButton, GInputText, GModalBottomSheet, GRadio, GTablePagination, GTextArea } from '@/components'
import SprintModuleShell from '@/components/shared/admin-layout/SprintModuleShell.vue'
import MobileStepperBanner from '@/components/shared/stepper/MobileStepperBanner.vue'
import SubmissionSuccessIllustration from '@/components/shared/illustration/SubmissionSuccessIllustration.vue'
import RowsPerPage from '../shared/components/RowsPerPage.vue'
import { pembinaanCases } from '../shared/data/prototypeData'
import { usePembinaanRole } from '../shared/composables/usePembinaanRole'
import { selectedSurveyCaseIds } from './surveySelection'
import { collateralForCases, saveInspections, type CollateralItem } from './collateralInspection'
import SurveyCustomerProfile from './SurveyCustomerProfile.vue'
import warningImage from '@/assets/figma/pembinaan-gadai-submission-warning-triangle.svg'
import '../shared/styles/table-scroll.css'

const route = useRoute()
const router = useRouter()
const { profileRole, withRole } = usePembinaanRole()
const isBulk = computed(() => route.query.bulk === '1')
const isDelegation = computed(() => route.query.source === 'delegasi')
const listPath = computed(() => isDelegation.value ? '/delegasi-pembinaan-gadai' : '/pembinaan-gadai')
const detailPath = computed(() => { const path = withRole(`/pembinaan-gadai/detail/${route.params.caseId || 'PG-000001'}`); return isDelegation.value ? `${path}${path.includes('?') ? '&' : '?'}source=delegasi` : path })
const ids = computed(() => isBulk.value ? selectedSurveyCaseIds(route.query.caseId, pembinaanCases) : selectedSurveyCaseIds(route.params.caseId, pembinaanCases))
const cases = computed(() => pembinaanCases.filter(customer => ids.value.includes(customer.id)))
const customer = computed(() => cases.value[0] ?? pembinaanCases[0]!)
const items = ref<CollateralItem[]>(collateralForCases(cases.value))
const stage = ref(isBulk.value ? 2 : 1)
const labels = computed(() => [...(isBulk.value ? [] : ['Profil Nasabah']), 'Keberadaan Barang Jaminan', 'Catatan'])
const conformity = ref('')
const notes = ref('')
const error = ref('')
const currentPage = ref(1)
const rowsPerPage = ref(10)
const pageItems = computed(() => items.value.slice((currentPage.value - 1) * rowsPerPage.value, currentPage.value * rowsPerPage.value))
watch(rowsPerPage, () => { currentPage.value = 1 })
const inspectionComplete = computed(() => items.value.length > 0 && items.value.every(item => item.inspected) && Boolean(conformity.value))
const notesComplete = computed(() => notes.value.trim().length >= 10 && notes.value.trim().length <= 200)
const editing = ref<CollateralItem | null>(null)
const location = ref('')
const vault = ref('')
const modalError = ref(false)
const showInspection = ref(false)
const showWarning = ref(false)
const confirmSave = ref(false)
const saveComplete = ref(false)
watch(saveComplete, (open, previous) => { if (previous && !open) void router.push(withRole(listPath.value)) })
function isComplete(step: number) { return step === 1 || (step === 2 ? inspectionComplete.value : notesComplete.value) }
function canGo(step: number) { return step !== stage.value && isComplete(step) && (step < 3 || inspectionComplete.value) }
function openInspection(item: CollateralItem) { editing.value = item; location.value = item.inspected ? item.location : ''; vault.value = item.inspected ? item.vault : ''; modalError.value = false; showInspection.value = true }
function saveInspection() {
  if (!location.value.trim() || !vault.value.trim()) { modalError.value = true; return }
  if (editing.value) Object.assign(editing.value, { location: location.value.trim(), vault: vault.value.trim(), inspected: true })
  showInspection.value = false
}
function next() {
  error.value = ''
  if (stage.value === 2 && !items.value.every(item => item.inspected)) { showWarning.value = true; return }
  if (stage.value === 2 && !conformity.value) { error.value = 'Pilih kesesuaian isi barang jaminan.'; return }
  if (stage.value === 3) { if (!notesComplete.value) { error.value = 'Isi catatan penting minimal 10 karakter dan maksimal 200 karakter.'; return } confirmSave.value = true; return }
  stage.value++
}
function previous() { if (stage.value > (isBulk.value ? 2 : 1)) stage.value--; else void router.push(isBulk.value ? withRole(listPath.value) : detailPath.value) }
function save() {
  try { saveInspections(localStorage, cases.value, items.value, conformity.value, notes.value, profileRole.value); confirmSave.value = false; saveComplete.value = true }
  catch { error.value = 'Data belum dapat disimpan. Periksa kembali data dan penyimpanan browser.' }
}
</script>

<template>
  <SprintModuleShell title="Survey Pembinaan Gadai" :breadcrumbs="[{ label: 'Beranda', to: withRole('/beranda') }, { label: 'Pembinaan Kredit' }, { label: isDelegation ? 'Daftar Delegasi Pembinaan Gadai' : 'Daftar Pembinaan Gadai', to: withRole(listPath) }, ...(isBulk ? [] : [{ label: 'Detail Pembinaan Gadai', to: detailPath }]), 'Survey Pembinaan Gadai']" :back-to="isBulk ? withRole(listPath) : detailPath" :home-to="withRole('/beranda')" :profile-role="profileRole" :show-auth-toggle="false" entry-navbar search-placeholder="Cari (contoh: Pengajuan Mikro)">
    <template #mobile-stepper><MobileStepperBanner :active-step="isBulk ? stage - 1 : stage" :steps="labels" /></template>
    <GAlert v-if="isBulk" class="pg-bulk-notice variant" color="light-blue" variant="info" label="Periksa barang jaminan setiap nasabah yang dipilih. Kesesuaian dan catatan akan disimpan untuk seluruh nasabah." />
    <GAlert v-if="!cases.length" class="variant" color="red" variant="danger" label="Tidak ada nasabah yang dipilih. Kembali ke daftar untuk memilih nasabah." />
    <div class="pg-survey-layout">
      <aside class="pg-survey-stepper" aria-label="Tahapan survey"><h2>Aktivitas Saya</h2><ol>
        <li v-for="(label, index) in labels" :key="label" :class="{ 'is-active': index + (isBulk ? 2 : 1) === stage, 'is-complete': isComplete(index + (isBulk ? 2 : 1)) && index + (isBulk ? 2 : 1) !== stage }">
          <button type="button" class="pg-step-button" :disabled="!canGo(index + (isBulk ? 2 : 1))" :aria-current="index + (isBulk ? 2 : 1) === stage ? 'step' : undefined" @click="stage = index + (isBulk ? 2 : 1); error = ''"><span class="pg-step-icon" :class="{ 'pg-step-icon--checked': isComplete(index + (isBulk ? 2 : 1)) }" aria-hidden="true"></span><span>{{ label }}</span></button>
        </li>
      </ol></aside>
      <section class="pg-survey-card">
        <SurveyCustomerProfile v-if="stage === 1" :customer="customer" />
        <template v-else-if="stage === 2">
          <div class="pg-survey-section">
            <h2>Kondisi &amp; Keberadaan Barang Jaminan</h2>
            <RowsPerPage v-model="rowsPerPage" label="Jumlah baris barang jaminan" />
            <div class="pg-collateral-scroll pg-horizontal-scroll" role="region" aria-label="Tabel pemeriksaan barang jaminan" tabindex="0">
              <table class="pg-collateral-table"><thead><tr><th>No</th><th>Nomor Kredit</th><th>Barang Jaminan</th><th>Jumlah Barang</th><th>Lokasi Barang Jaminan</th><th>Nomor Lokasi pada Kluis</th><th>Aksi</th></tr></thead>
                <tbody><tr v-for="(item, index) in pageItems" :key="`${item.caseId}:${item.number}`"><td>{{ (currentPage - 1) * rowsPerPage + index + 1 }}</td><td>{{ item.number }}</td><td>{{ item.name }}</td><td>{{ item.quantity }}</td><td>{{ item.location }}</td><td>{{ item.vault }}</td><td><GButton :label="item.inspected ? 'Ubah' : 'Periksa'" :type="item.inspected ? 'neutral' : 'secondary'" size="sm" @click="openInspection(item)" /></td></tr></tbody>
              </table>
            </div>
            <div class="pg-collateral-pagination"><span>Menampilkan {{ items.length ? (currentPage - 1) * rowsPerPage + 1 : 0 }} sampai {{ Math.min(currentPage * rowsPerPage, items.length) }} dari {{ items.length }} baris</span><GTablePagination v-if="items.length > rowsPerPage" v-model="currentPage" :total-rows="items.length" :per-page="rowsPerPage" /></div>
          </div>
          <div class="pg-survey-section pg-survey-section--divided"><h2>Kesesuaian Isi Barang Jaminan</h2><p class="pg-survey-intro">Pilih kesesuaian isi barang jaminan berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:</p><GRadio v-model="conformity" class="pg-radio" :items="[{ value: 'Sesuai', text: 'Sesuai' }, { value: 'Tidak sesuai', text: 'Tidak sesuai' }]" /><p v-if="error" class="pg-survey-error" role="alert">{{ error }}</p></div>
        </template>
        <div v-else class="pg-survey-section"><h2>Catatan Penting</h2><GTextArea v-model="notes" variant="count" :max-length="200" placeholder="Tuliskan catatan penting yang ditemukan pada pembinaan" /><small>Minimal 10 karakter, maksimal 200 karakter.</small><p v-if="error" class="pg-survey-error" role="alert">{{ error }}</p></div>
      </section>
    </div>
    <template #actions><GButton v-if="stage > (isBulk ? 2 : 1)" label="Sebelumnya" type="neutral" size="md" @click="previous" /><GButton :label="stage === 3 ? 'Simpan' : 'Selanjutnya'" type="primary" size="md" :disabled="!cases.length" @click="next" /></template>
    <GModalBottomSheet v-model="showInspection" title="Periksa Barang Jaminan" size="md" scrollable class="pg-inspection-modal"><template #body><div class="pg-inspection-fields">
      <GInputText :model-value="editing?.number || ''" label="Nomor Kredit" disabled /><GInputText :model-value="editing?.name || ''" label="Barang Jaminan" disabled /><GInputText :model-value="editing?.quantity || ''" label="Jumlah Barang Jaminan" disabled />
      <GInputText v-model="location" label="Lokasi Barang Jaminan" placeholder="Masukkan lokasi" :error="modalError && !location.trim() ? 'Masukkan lokasi barang jaminan.' : ''" /><GInputText v-model="vault" label="Nomor Lokasi pada Kluis" placeholder="Masukkan nomor lokasi" :error="modalError && !vault.trim() ? 'Masukkan nomor lokasi pada kluis.' : ''" />
    </div></template><template #footer><GButton label="Simpan" type="primary" size="md" class="w-100" @click="saveInspection" /></template></GModalBottomSheet>
    <GModalBottomSheet v-model="showWarning" size="sm" hide-divider><template #body><div class="pg-success-illustration"><img :src="warningImage" alt="" /></div><h2 class="pg-modal-title">Lakukan Pemeriksaan</h2><p>Anda belum dapat melanjutkan proses karena pemeriksaan barang jaminan belum dilakukan.</p></template><template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="showWarning = false" /></template></GModalBottomSheet>
    <GModalBottomSheet v-model="confirmSave" title="Simpan Survey" size="sm"><template #body><p>Apakah kamu yakin ingin menyimpan Survey Pembinaan Gadai?</p><p v-if="error" class="pg-survey-error" role="alert">{{ error }}</p></template><template #footer><div class="pg-modal-actions"><GButton label="Kembali" type="neutral" size="md" @click="confirmSave = false" /><GButton label="Simpan" type="primary" size="md" @click="save" /></div></template></GModalBottomSheet>
    <GModalBottomSheet v-model="saveComplete" size="sm" hide-divider><template #body><div class="pg-success-illustration"><SubmissionSuccessIllustration /></div><h2 class="pg-modal-title">Survey Telah Disimpan</h2><p>Data survey telah tersimpan.</p></template><template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="saveComplete = false" /></template></GModalBottomSheet>
  </SprintModuleShell>
</template>
<style scoped lang="scss">
@use './survey-layout.scss';
.pg-inspection-fields { display:flex; flex-direction:column; gap:8px; }
:global(.pg-inspection-modal .modal-dialog) { max-width:564px; }
@media(max-width:768px) { :global(.pg-inspection-modal .modal-dialog) { max-width:100%; } }
.pg-collateral-scroll { margin-top:16px; overflow:auto; border-radius:6px; }
.pg-collateral-table { width:1161px; table-layout:fixed; border-collapse:separate; border-spacing:0; color:var(--g-kit-black-80, #252528); font-size:14px; }
.pg-collateral-table th { height:76px; padding:12px 16px; border-right:1px solid rgba(255,255,255,.45); background:var(--g-kit-lime-50, #00ab4e); color:white; text-align:left; }
.pg-collateral-table th:nth-child(1) { width:67px; }.pg-collateral-table th:nth-child(2) { width:200px; }.pg-collateral-table th:nth-child(3) { width:300px; }.pg-collateral-table th:nth-child(4) { width:100px; }.pg-collateral-table th:nth-child(5),.pg-collateral-table th:nth-child(6) { width:200px; }.pg-collateral-table th:last-child { width:94px; }
.pg-collateral-table td { height:68px; padding:8px 16px; border-right:1px solid var(--g-kit-black-20, #eee); border-bottom:1px solid var(--g-kit-black-20, #eee); background:white; }.pg-collateral-table tbody tr:nth-child(even) td { background:var(--g-kit-black-10, #f8f8f8); }
.pg-collateral-table th:last-child,.pg-collateral-table td:last-child { position:sticky; right:0; border-left:1px solid var(--g-kit-black-20, #eee); }.pg-collateral-table th:last-child { z-index:2; }.pg-collateral-table td:last-child { z-index:1; }
.pg-collateral-pagination { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-top:16px; font-size:14px; }
@media(max-width:767px) { .pg-collateral-pagination { flex-wrap:wrap; } }
</style>
