<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAlert, GButton, GInputSmallDate, GModalBottomSheet, GRadio, GTextArea } from '@/components'
import { formatRupiah, loansFor, pembinaanCases, totalAppraisalFor } from '../shared/data/prototypeData'
import CustomCheckbox from 'kitvue-public/src/components/Checkbox/CustomCheckbox.vue'
import SprintModuleShell from '@/components/shared/admin-layout/SprintModuleShell.vue'
import ModuleSectionCard from '@/components/shared/card/ModuleSectionCard.vue'
import MobileStepperBanner from '@/components/shared/stepper/MobileStepperBanner.vue'
import SubmissionSuccessIllustration from '@/components/shared/illustration/SubmissionSuccessIllustration.vue'
import { usePembinaanRole } from '../shared/composables/usePembinaanRole'
import { saveCaseRecords } from '../shared/storage/prototypeStorage'
import { clearApprovalDecisions } from '../persetujuan/approvalStorage'
import { businessSections, photoFields, type BusinessKey, type PhotoKey } from './highExposureSurvey'
import SurveyPhotoField from './SurveyPhotoField.vue'
import { selectedSurveyCaseIds, surveyUsesHighExposure } from './surveySelection'

const route = useRoute()
const router = useRouter()
const { profileRole, withRole } = usePembinaanRole()
const isBulk = computed(() => route.query.bulk === '1')
const isDelegation = computed(() => route.query.source === 'delegasi')
const listPath = computed(() => isDelegation.value ? '/delegasi-pembinaan-gadai' : '/pembinaan-gadai')
const detailPath = computed(() => {
  const path = withRole(`/pembinaan-gadai/detail/${route.params.caseId || 'PG-000001'}`)
  return isDelegation.value ? `${path}${path.includes('?') ? '&' : '?'}source=delegasi` : path
})
const caseIds = computed(() => {
  if (!isBulk.value) return [String(route.params.caseId || 'PG-000001')]
  const ids = route.query.caseId
  return selectedSurveyCaseIds(ids, pembinaanCases)
})
const selectedCases = computed(() => pembinaanCases.filter(item => caseIds.value.includes(item.id)))
// Bulk mengikuti tiga tahap Figma; tahap tambahan eksposur tinggi hanya untuk survey individual.
const highExposure = computed(() => surveyUsesHighExposure(isBulk.value, selectedCases.value))
const conditionStage = computed(() => highExposure.value ? 4 : 3)
const notesStage = computed(() => highExposure.value ? 5 : 4)
const activities = [
  'Menghubungi nasabah dengan telepon atau video call',
  'Menghubungi media pesan instan (SMS, WhatsApp, Telegram, dll.)',
  'Mengunjungi tempat tinggal nasabah',
]
const selectedActivities = ref<string[]>([])
const hasValidationError = ref(false)
const stage = ref(isBulk.value ? 2 : 1)
const customer = computed(() => pembinaanCases.find(item => item.id === route.params.caseId) ?? pembinaanCases[0]!)
const appraisal = ref('')
const condition = ref('')
const outcome = ref('')
const commitmentDate = ref('')
const notes = ref('')
const business = reactive<Record<BusinessKey, string>>({ economy: '', workforce: '', development: '', marketing: '', legal: '' })
const photos = reactive<Record<PhotoKey, File | null>>({ customer: null, collateral: null, business: null })
const saving = ref(false)
const saveError = ref('')
const confirmSave = ref(false)
const saveComplete = ref(false)
watch(saveComplete, (open, wasOpen) => {
  if (wasOpen && !open) void router.push(withRole(listPath.value))
})
const stageLabels = computed(() => [
  ...(isBulk.value ? [] : ['Profil Nasabah']),
  'Aktivitas Pembinaan',
  ...(highExposure.value ? ['Kondisi Usaha / Ekonomi'] : []),
  'Kondisi Agunan',
  'Catatan',
])
const appraisalOptions = [
  'Taksiran nilai agunan meningkat dengan indikasi kenaikan harga pasar aset',
  'Taksiran nilai agunan masih sama dengan kondisi awal permohonan kredit',
  'Taksiran nilai agunan menurun dengan indikasi penurunan nilai pasar atau kerusakan fisik',
]
const conditionOptions = ['Masih lengkap & kondisi baik', 'Rusak sebagian', 'Rusak', 'Hilang sebagian', 'Hilang']
const outcomeOptions = [
  'Nasabah ingin mengajukan perpanjangan', 'Nasabah ingin mengajukan top up',
  'Nasabah ingin mengajukan cicilan', 'Nasabah ingin melunasi pinjaman (tebus gadai)',
  'Nasabah ingin tebus sebagian', 'Nasabah tidak bisa dihubungi / tidak ada di tempat',
]
const radioItems = (items: string[]) => items.map(value => ({ value, text: value }))

function isStageComplete(step: number) {
  if (step === 1) return true
  if (step === 2) return selectedActivities.value.length > 0
  if (highExposure.value && step === 3) return businessSections.every(section => Boolean(business[section.key]))
  if (step === conditionStage.value) return Boolean(appraisal.value && condition.value)
  return Boolean(commitmentDate.value && notes.value.trim().length >= 10)
}

function goToCompletedStage(step: number) {
  if (!canGoToStage(step)) return
  stage.value = step
  hasValidationError.value = false
}

function canGoToStage(step: number) {
  if (step === stage.value || !isStageComplete(step)) return false
  for (let prior = isBulk.value ? 2 : 1; prior < step; prior++) {
    if (!isStageComplete(prior)) return false
  }
  return true
}

function toggleActivity(value: string) {
  hasValidationError.value = false
  if (selectedActivities.value.includes(value)) {
    selectedActivities.value = selectedActivities.value.filter((item) => item !== value)
    return
  }
  if (selectedActivities.value.length < 2) selectedActivities.value = [...selectedActivities.value, value]
  else hasValidationError.value = true
}

function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Foto tidak dapat dibaca.'))
    reader.onerror = () => reject(new Error('Foto tidak dapat dibaca.'))
    reader.readAsDataURL(file)
  })
}

async function saveSurvey() {
  if (!caseIds.value.length || saving.value) return
  saving.value = true
  saveError.value = ''
  let photoSetKey = ''
  const previousRecords = new Map(caseIds.value.map(id => [id, localStorage.getItem(`pembinaan-survey:${id}`)]))
  try {
    const files = highExposure.value ? photoFields.filter(field => photos[field.key]) : []
    if (files.length) {
      const entries = await Promise.all(files.map(async field => [field.key, await readPhoto(photos[field.key]!)] as const))
      photoSetKey = `pembinaan-survey-photos:${crypto.randomUUID()}`
      localStorage.setItem(photoSetKey, JSON.stringify(Object.fromEntries(entries)))
    }
    saveCaseRecords(localStorage, 'survey', caseIds.value, { activities: selectedActivities.value, ...(highExposure.value ? { business: { ...business }, photoSetKey: photoSetKey || null } : {}), appraisal: appraisal.value, condition: condition.value, outcome: outcome.value, commitmentDate: commitmentDate.value, notes: notes.value })
    // A new survey creates a new pending decision for each selected customer.
    clearApprovalDecisions(localStorage, caseIds.value)
    confirmSave.value = false
    saveComplete.value = true
  } catch {
    if (photoSetKey) localStorage.removeItem(photoSetKey)
    for (const [id, value] of previousRecords) {
      if (value === null) localStorage.removeItem(`pembinaan-survey:${id}`)
      else localStorage.setItem(`pembinaan-survey:${id}`, value)
    }
    saveError.value = 'Data belum dapat disimpan. Periksa ruang penyimpanan browser dan coba lagi.'
  } finally {
    saving.value = false
  }
}

function previous() {
  if (stage.value > (isBulk.value ? 2 : 1)) {
    stage.value -= 1
    return
  }
  void router.push(isBulk.value ? withRole(listPath.value) : detailPath.value)
}

function next() {
  if (stage.value === 2 && selectedActivities.value.length === 0) {
    hasValidationError.value = true
    return
  }
  if (highExposure.value && stage.value === 3 && !businessSections.every(section => business[section.key])) {
    hasValidationError.value = true
    return
  }
  if (stage.value === conditionStage.value && (!appraisal.value || !condition.value)) {
    hasValidationError.value = true
    return
  }
  if (stage.value === notesStage.value) {
    if (!commitmentDate.value || notes.value.trim().length < 10) {
      hasValidationError.value = true
      return
    }
    confirmSave.value = true
    return
  }
  stage.value += 1
  hasValidationError.value = false
}
</script>

<template>
  <SprintModuleShell
    title="Survey Pembinaan Gadai"
    :breadcrumbs="[{ label: 'Beranda', to: withRole('/beranda') }, { label: 'Pembinaan Kredit' }, { label: isDelegation ? 'Daftar Delegasi Pembinaan Gadai' : 'Daftar Pembinaan Gadai', to: withRole(listPath) }, ...(isBulk ? [] : [{ label: 'Detail Pembinaan Gadai', to: detailPath }]), 'Survey Pembinaan Gadai']"
    :back-to="isBulk ? withRole(listPath) : detailPath"
    :home-to="withRole('/beranda')"
    :profile-role="profileRole"
    :show-auth-toggle="false"
    entry-navbar
    search-placeholder="Cari (contoh: Pengajuan Mikro)"
  >
    <template #mobile-stepper>
      <MobileStepperBanner :active-step="isBulk ? stage - 1 : stage" :steps="stageLabels" />
    </template>
    <GAlert v-if="isBulk" class="pg-bulk-notice variant" color="light-blue" variant="info" label="Pastikan seluruh data yang dipilih memiliki aktivitas pembinaan, kondisi agunan, dan catatan pembinaan yang sama. Setelah diproses, data tidak dapat diubah secara terpisah untuk setiap Nasabah." />
    <GAlert v-if="isBulk && !caseIds.length" class="variant" color="red" variant="danger" label="Tidak ada nasabah yang dipilih. Kembali ke daftar untuk memilih nasabah." />
    <div class="pg-survey-layout">
      <aside class="pg-survey-stepper" aria-label="Tahapan survey">
        <h2>Aktivitas Saya</h2>
        <ol>
          <li v-for="(label, index) in stageLabels" :key="label" :class="{ 'is-active': index + (isBulk ? 2 : 1) === stage, 'is-complete': isStageComplete(index + (isBulk ? 2 : 1)) && index + (isBulk ? 2 : 1) !== stage }">
            <button type="button" class="pg-step-button" :disabled="!canGoToStage(index + (isBulk ? 2 : 1))" :aria-current="index + (isBulk ? 2 : 1) === stage ? 'step' : undefined" @click="goToCompletedStage(index + (isBulk ? 2 : 1))">
              <span class="pg-step-icon" :class="{ 'pg-step-icon--checked': isStageComplete(index + (isBulk ? 2 : 1)) }" aria-hidden="true"></span>
              <span>{{ label }}</span>
            </button>
          </li>
        </ol>
      </aside>

      <section class="pg-survey-card">
        <template v-if="stage === 1">
          <ModuleSectionCard title="Data Nasabah" class="pg-profile-section pg-profile">
          <GAlert class="variant" color="light-blue" variant="info" label="Jika terdapat perubahan data nasabah, silakan lakukan update data pada aplikasi PASSION." />
          <dl class="pg-profile-grid">
            <div v-for="item in [['NIK', '1234 5678 9012 3456'], ['CIF', customer.cif], ['Nama', customer.name], ['Jenis Kelamin', 'Perempuan'], ['Nomor Telepon', customer.phone], ['Alamat', 'Jl. Salemba No. 10 RT. 005 RW. 001 Cikini, Menteng, Jakarta Pusat, DKI Jakarta']]" :key="item[0]"><dt>{{ item[0] }}</dt><dd>: {{ item[1] }}</dd></div>
          </dl>
          </ModuleSectionCard>
          <ModuleSectionCard title="Detail Kredit" class="pg-profile-section pg-profile-section--divided">
          <dl class="pg-profile-grid">
            <div v-for="item in [['Jumlah Nomor Kredit', String(customer.loanCount)], ['Outlet', customer.outlet === 'atrium' ? 'UPC Atrium Senen' : 'CP Pasar Senen'], ['Tanggal Jatuh Tempo Terdekat', customer.dueDate], ['Jumlah Uang Pinjaman', formatRupiah(customer.totalExposure, true)], ['Jumlah Uang Pinjaman yang akan Jatuh Tempo dalam 14 hari', formatRupiah(loansFor(customer).filter(loan => loan.creditType === 'Jatuh Tempo dalam 14 Hari').reduce((total, loan) => total + loan.amount, 0), true)], ['Total Taksiran', formatRupiah(totalAppraisalFor(customer), true)]]" :key="item[0]"><dt>{{ item[0] }}</dt><dd>: {{ item[1] }}</dd></div>
          </dl>
          </ModuleSectionCard>
        </template>
        <div v-else-if="stage === 2" class="pg-survey-section pg-survey-section--activity">
          <h2>Aktivitas Pembinaan</h2>
          <p class="pg-survey-intro">Pilih aktivitas pembinaan kredit yang dilakukan kepada nasabah:</p>
          <p class="pg-survey-limit">Maksimal pilih 2</p>
          <div class="pg-survey-options">
            <CustomCheckbox v-for="activity in activities" :key="activity" class="pg-survey-option"
              :model-value="selectedActivities.includes(activity)" role="checkbox" tabindex="0" :aria-checked="selectedActivities.includes(activity)" :aria-disabled="selectedActivities.length >= 2 && !selectedActivities.includes(activity)" @keydown.space.prevent="toggleActivity(activity)" :disabled="selectedActivities.length >= 2 && !selectedActivities.includes(activity)" :label="activity" @update:model-value="toggleActivity(activity)" />
          </div>
          <p v-if="hasValidationError" class="pg-survey-error" role="alert">Pilih minimal satu aktivitas dan maksimal dua aktivitas pembinaan.</p>
        </div>

        <template v-else-if="highExposure && stage === 3">
          <div v-for="(section, index) in businessSections" :key="section.key" class="pg-survey-section" :class="{ 'pg-survey-section--divided': index > 0 }">
            <h2>{{ section.title }}</h2>
            <p class="pg-survey-intro">{{ section.prompt }}</p>
            <GRadio v-model="business[section.key]" class="pg-radio" :items="radioItems([...section.options])" />
          </div>
          <p v-if="hasValidationError" class="pg-survey-error pg-business-error" role="alert">Lengkapi seluruh kondisi usaha / ekonomi.</p>
        </template>
        <template v-else-if="stage === conditionStage">
          <div class="pg-survey-section">
            <h2>Taksiran Nilai Agunan</h2>
            <p class="pg-survey-intro">Pilih perubahan taksiran nilai agunan berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:</p>
            <GRadio v-model="appraisal" class="pg-radio" :items="radioItems(appraisalOptions)" />
          </div>
          <div class="pg-survey-section pg-survey-section--divided">
            <h2>Kondisi Barang Jaminan</h2>
            <p class="pg-survey-intro">Pilih kondisi fisik dan kelengkapan barang jaminan berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:</p>
            <GRadio v-model="condition" class="pg-radio" :items="radioItems(conditionOptions)" />
            <p v-if="hasValidationError" class="pg-survey-error" role="alert">Pilih taksiran dan kondisi barang jaminan.</p>
          </div>
        </template>
        <div v-show="stage === notesStage">
          <div class="pg-survey-section">
            <h2>Catatan Pembinaan</h2>
            <p class="pg-survey-intro">Catatan-catatan penting berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:</p>
            <GRadio v-model="outcome" class="pg-radio" :items="radioItems(outcomeOptions)" />
          </div>
          <div class="pg-survey-section pg-survey-section--divided">
            <h2>Tanggal Komitmen Nasabah</h2>
            <p class="pg-survey-intro">Pilih tanggal komitmen kesanggupan Nasabah berdasarkan hasil Aktivitas Pembinaan yang telah Anda lakukan:</p>
            <div class="pg-date"><GInputSmallDate v-model="commitmentDate" title="Tanggal Komitmen" placeholder="Pilih tanggal" format-type="short" /></div>
          </div>
          <div v-if="highExposure" class="pg-survey-section pg-survey-section--divided">
            <h2>Foto Survey Pembinaan Gadai</h2>
            <p class="pg-survey-intro">Foto Hasil Kunjungan (3 Foto)</p>
            <div class="pg-survey-photos">
              <SurveyPhotoField v-for="field in photoFields" :key="field.key" :field-key="field.key" :label="field.label" @change="photos[field.key] = $event" />
            </div>
          </div>
          <div class="pg-survey-section pg-survey-section--divided">
            <h2>Catatan Penting</h2>
            <GTextArea v-model="notes" variant="count" :max-length="200" placeholder="Tuliskan catatan penting yang ditemukan pada pembinaan" />
            <small>Minimal 10 karakter, maksimal 200 karakter.</small>
            <p v-if="hasValidationError" class="pg-survey-error" role="alert">Lengkapi tanggal komitmen dan catatan minimal 10 karakter.</p>
          </div>
        </div>
      </section>
    </div>

    <template #actions>
      <GButton v-if="stage > (isBulk ? 2 : 1)" label="Sebelumnya" type="neutral" size="md" @click="previous" />
      <GButton :label="stage === notesStage ? 'Simpan' : 'Selanjutnya'" type="primary" size="md" :disabled="isBulk && !caseIds.length" @click="next" />
    </template>
    <GModalBottomSheet v-model="confirmSave" title="Simpan Survey" size="sm" class="pg-save-confirmation">
      <template #body><p class="pg-save-confirmation__copy">Apakah kamu yakin ingin menyimpan Survey Pembinaan Gadai?</p><p v-if="saveError" class="pg-survey-error" role="alert">{{ saveError }}</p></template>
      <template #footer><div class="pg-modal-actions"><GButton label="Kembali" type="neutral" size="md" :disabled="saving" @click="confirmSave = false" /><GButton label="Simpan" type="primary" size="md" :loading="saving" @click="saveSurvey" /></div></template>
    </GModalBottomSheet>
    <GModalBottomSheet v-model="saveComplete" size="sm" hide-divider>
      <template #body><div class="pg-success-illustration"><SubmissionSuccessIllustration /></div><h2 class="pg-modal-title">Survey Telah Disimpan</h2><p>Data survey telah tersimpan dan kini menunggu persetujuan atasan langsung.</p></template>
      <template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="router.push(withRole(listPath))" /></template>
    </GModalBottomSheet>
  </SprintModuleShell>
</template>

<style scoped lang="scss">
.pg-survey-layout { display:grid; grid-template-columns:270px minmax(0,1fr); gap:24px; margin:16px 0 32px; }
.pg-bulk-notice { margin-top:16px; }
.pg-bulk-notice :deep(.alert) { margin:0; }
.pg-survey-stepper,.pg-survey-card { min-width:0; border:0; border-radius:8px; background:var(--g-kit-white, #fff); box-shadow:var(--bb-elevation-1, 0 2px 6px rgba(0,0,0,.14), 0 0 2px rgba(0,0,0,.08)); }
.pg-survey-stepper { align-self:start; padding:24px; background:var(--g-kit-black-10, #f8f8f8); }
.pg-survey-stepper h2 { margin:0 0 32px; color:var(--g-kit-black-80, #252528); font-size:20px; font-weight:800; line-height:30px; }
.pg-survey-stepper ol { display:flex; flex-direction:column; gap:16px; margin:0; padding:0; list-style:none; }
.pg-survey-stepper li { background:var(--g-kit-white, #fff); border:1px solid var(--g-kit-black-20, #eeeeef); border-radius:6px; color:var(--g-kit-black-50, #939597); font-size:16px; line-height:24px; font-weight:800; }
.pg-step-button { display:flex; width:100%; min-height:54px; align-items:center; gap:8px; padding:15px; border:0; border-radius:inherit; background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.pg-step-button:disabled { cursor:default; }
.pg-step-button:focus-visible { outline:2px solid var(--g-kit-lime-50, #00ab4e); outline-offset:2px; }
.pg-survey-stepper li.is-active { border-color:var(--g-kit-lime-50, #00ab4e); background:var(--g-kit-lime-10, #e6f6ea); color:var(--g-kit-lime-50, #00ab4e); }
.pg-survey-stepper li.is-complete { color:var(--g-kit-black-50, #939597); }
.pg-step-icon { display:grid; width:24px; height:24px; flex:0 0 24px; place-items:center; border-radius:50%; background:var(--g-kit-black-50, #939597); color:white; font-size:13px; font-weight:800; }
.is-active .pg-step-icon { background:var(--g-kit-white, #fff); border:4px solid var(--g-kit-lime-50, #00ab4e); font-size:0; }
.is-active .pg-step-icon--checked { background:var(--g-kit-lime-50, #00ab4e); border:0; }
.pg-step-icon--checked::after { width:6px; height:10px; border:solid var(--g-kit-white, #fff); border-width:0 2px 2px 0; content:""; transform:translateY(-1px) rotate(45deg); }
.is-complete .pg-step-icon { background:var(--g-kit-lime-50, #00ab4e); }
.pg-survey-card { min-height:640px; padding:24px 0; }
.pg-survey-section { padding:0 24px; }
.pg-survey-section--divided { margin-top:16px; padding-top:16px; border-top:8px solid var(--g-kit-black-10, #f8f8f8); }
.pg-survey-section :deep(.radio-container) { flex-direction:column; gap:12px; }
.pg-survey-section :deep(.radio-column) { flex:0 0 auto; width:100%; }
.pg-survey-section :deep(.radio-content) { display:flex; min-height:24px; align-items:center; gap:8px; padding:0; border:0; background:transparent; font-size:14px; line-height:20px; }
.pg-survey-section :deep(.radio-content),.pg-survey-section :deep(.radio-text),.pg-survey-section :deep(.radio-icon) { cursor:pointer; }
/* Override Kitvue's card states for the survey's plain radio layout. */
.pg-survey-section :deep(.radio-container .radio-content),
.pg-survey-section :deep(.radio-container .radio-content.radio-content--checked),
.pg-survey-section :deep(.radio-container .radio-content:hover:not(.radio-content--disabled)),
.pg-survey-section :deep(.radio-container .radio-content:focus-within) { color:var(--g-kit-black-80, #252528); border:0; outline:0; background:transparent; }
.pg-survey-section :deep(.radio-input:focus-visible + .radio-icon) { outline:2px solid var(--g-kit-lime-50, #00ab4e); outline-offset:2px; border-radius:50%; }
.pg-survey-section :deep(.radio-icon) { flex-basis:20px; width:20px; height:20px; }
.pg-survey-section :deep(.radio-icon__image) { width:20px; height:20px; }
.pg-survey-section :deep(.radio-text) { overflow:visible; white-space:normal; color:inherit; font-size:14px; font-weight:600; line-height:20px; }
.pg-date { max-width:328px; margin-top:16px; }
.pg-date :deep(.desktop:has(.input-group.active)) { position:relative; z-index:1001; }
.pg-date :deep(.content-date) { z-index:1001; }
.pg-survey-section :deep(.text-area) { min-height:100px; }
.pg-survey-section :deep(.text-counter) { display:none; }
.pg-profile :deep(.alert) { margin:0; padding:12px; font-size:12px; line-height:18px; }
.pg-profile-section { margin:0; padding:0 24px; border:0; border-radius:0; }
.pg-profile-section--divided { margin-top:16px; padding-top:16px; border-top:8px solid var(--g-kit-black-10, #f8f8f8); }
.pg-profile-section :deep(.module-section-card__title) { font-size:20px; line-height:30px; }
.pg-profile-section--divided .pg-profile-grid { margin-top:0; }
.pg-profile-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px 24px; margin:16px 0 0; }
.pg-profile-grid div { display:grid; grid-template-columns:198px minmax(0,1fr); gap:4px; font-size:16px; line-height:24px; }
.pg-profile-grid dt { font-weight:800; }
.pg-profile-grid dd { margin:0; }
.pg-modal-title { margin:0; color:var(--g-kit-black-80, #252528); font-size:20px; font-weight:800; }
.pg-save-confirmation__copy { margin:0; color:var(--g-kit-black-60, #58585b); font-size:14px; line-height:20px; }
:global(.modal.custom-modal.pg-save-confirmation .custom-modal-footer) { padding-top:0; border-top:0; }
.pg-modal-actions { display:flex; flex-direction:column; gap:8px; }
.pg-modal-actions :deep(.btn) { width:100%; }
.pg-success-illustration { display:flex; justify-content:center; margin-bottom:24px; }
.pg-survey-section small { color:var(--g-kit-black-60, #58585b); }
.pg-survey-section h2 { margin:0 0 16px; color:var(--g-kit-black-80, #252528); font-size:20px; font-weight:800; line-height:30px; }
.pg-survey-intro { margin:0 0 12px; color:var(--g-kit-black-80, #252528); font-size:16px; font-weight:800; line-height:24px; }
.pg-survey-section--activity .pg-survey-intro { margin-bottom:4px; }
.pg-business-error { margin-left:24px; margin-right:24px; }
.pg-survey-photos { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:16px; }
.pg-survey-limit { margin:0 0 12px; color:var(--g-kit-black-60, #58585b); font-size:16px; font-weight:600; line-height:24px; }
.pg-survey-options { display:flex; flex-direction:column; gap:12px; }
.pg-survey-option { display:flex; min-height:24px; align-items:center; gap:8px; color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:600; line-height:20px; cursor:pointer; }
.pg-survey-option :deep(.label-disabled) { color:var(--g-kit-black-80, #252528); }
.pg-survey-option[aria-disabled="true"] :deep(.label-disabled) { color:var(--g-kit-black-50, #939597); }
.pg-survey-option input { width:24px; height:24px; flex:0 0 24px; margin:0; accent-color:var(--g-kit-lime-50, #00ab4e); }
.pg-survey-error { margin:12px 0 0; color:#c53b3b; font-size:12px; font-weight:700; }
.pg-survey-section textarea { width:100%; max-width:810px; padding:12px; border:1px solid #b8b8bc; border-radius:6px; color:var(--g-kit-black-80, #252528); font:inherit; }
:deep(.sprint-module-shell__actions-inner .btn) { min-width:200px; }
@media(max-width:900px) {
  .pg-survey-layout { grid-template-columns:minmax(0,1fr); }
  .pg-survey-stepper { padding:16px; }
  .pg-survey-stepper h2 { margin-bottom:12px; }
  .pg-survey-stepper ol { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
  .pg-survey-card { min-height:480px; padding:18px 0; }
  .pg-profile :deep(.alert) { margin:0; padding:12px; font-size:12px; line-height:18px; }
.pg-profile-grid { grid-template-columns:1fr; }
}
@media(max-width:560px) {
  .pg-survey-stepper ol { grid-template-columns:minmax(0,1fr); }
  :deep(.sprint-module-shell__actions-inner .btn) { min-width:0; flex:1; }
}
@media(max-width:767px) {
  .pg-survey-layout { gap:8px; margin:0 0 16px; }
  .pg-survey-stepper { display:none; }
  .pg-survey-stepper,.pg-survey-card { border:0; border-radius:0; box-shadow:none; }
  .pg-survey-section,.pg-profile-section { padding-left:16px; padding-right:16px; }
  .pg-profile-grid div { grid-template-columns:minmax(110px, 38%) minmax(0,1fr); font-size:14px; line-height:20px; }
  .pg-survey-photos { grid-template-columns:1fr; }
}
</style>
