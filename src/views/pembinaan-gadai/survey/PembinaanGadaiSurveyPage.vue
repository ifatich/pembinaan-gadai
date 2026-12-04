<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GAlert, GButton, GInputSmallDate, GModalBottomSheet, GRadio, GTextArea } from '@/components'
import { pembinaanCases } from '../shared/data/prototypeData'
import CustomCheckbox from 'kitvue-public/src/components/Checkbox/CustomCheckbox.vue'
import SprintModuleShell from '@/components/shared/admin-layout/SprintModuleShell.vue'
import SurveyCustomerProfile from './SurveyCustomerProfile.vue'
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
    saveCaseRecords(localStorage, 'survey', caseIds.value, { savedAt: new Date().toISOString(), activities: selectedActivities.value, ...(highExposure.value ? { business: { ...business }, photoSetKey: photoSetKey || null } : {}), appraisal: appraisal.value, condition: condition.value, outcome: outcome.value, commitmentDate: commitmentDate.value, notes: notes.value })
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
        <SurveyCustomerProfile v-if="stage === 1" :customer="customer" />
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
@use './survey-layout.scss';
</style>
