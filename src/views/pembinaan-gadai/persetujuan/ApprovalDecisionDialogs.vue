<script setup lang="ts">
import { ref, watch } from 'vue'
import { GButton, GModalBottomSheet } from '@/components'
import SubmissionSuccessIllustration from '@/components/shared/illustration/SubmissionSuccessIllustration.vue'
import { saveApprovalDecisions, type ApprovalDecision } from './approvalStorage'

const open = defineModel<boolean>({ default: false })
const props = defineProps<{ caseIds: readonly string[]; action: ApprovalDecision; showBulkNotice?: boolean }>()
const emit = defineEmits<{ saved: []; finished: [] }>()
const success = ref(false)
const error = ref('')
watch(open, value => { if (value) error.value = '' })
watch(success, (value, previous) => { if (previous && !value) emit('finished') })
function save() {
  try {
    saveApprovalDecisions(localStorage, props.caseIds, props.action)
    open.value = false
    emit('saved')
    success.value = true
  } catch { error.value = 'Data belum dapat disimpan. Silakan coba lagi.' }
}
</script>

<template>
  <GModalBottomSheet v-model="open" title="Konfirmasi" size="sm" class="pg-approval-confirmation">
    <template #body><p v-if="showBulkNotice" class="pg-confirm-notice">Data yang dipilih akan diproses secara bersamaan. Pastikan aktivitas pembinaan, kondisi agunan, dan catatan pembinaan <strong>memiliki kondisi yang sama</strong>.</p><p class="pg-confirm-question">{{ showBulkNotice && action === 'setuju' ? 'Apakah Anda yakin akan melakukan persetujuan?' : `Apakah Anda yakin akan melakukan ${action === 'setuju' ? 'persetujuan' : 'penolakan'} pada daftar pembinaan terpilih?` }}</p><p v-if="error" role="alert">{{ error }}</p></template>
    <template #footer><div class="pg-confirm-actions"><GButton :label="showBulkNotice && action === 'setuju' ? 'Cek Kembali' : 'Batalkan'" type="neutral" size="md" @click="open = false" /><GButton label="Ya, Lanjutkan" type="primary" size="md" @click="save" /></div></template>
  </GModalBottomSheet>
  <GModalBottomSheet v-model="success" size="sm" hide-divider class="pg-approval-success">
    <template #body><div class="pg-approval-success-art"><SubmissionSuccessIllustration /></div><h2 class="pg-approval-success-title">{{ action === 'setuju' ? 'Berhasil Disetujui' : 'Berhasil Ditolak' }}</h2><p class="pg-approval-success-copy">{{ action === 'setuju' ? 'Data pembinaan terpilih berhasil disetujui.' : 'Data pembinaan terpilih berhasil ditolak dan harus dilakukan pembinaan kembali.' }}</p></template>
    <template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="success = false" /></template>
  </GModalBottomSheet>
</template>
<style scoped>
.pg-confirm-notice, .pg-confirm-question { color:var(--g-kit-black-60, #58585b); font-size:14px; font-weight:var(--g-kit-font-weight-normal, 600); line-height:20px; }
.pg-confirm-notice { margin:0 0 20px; }
.pg-confirm-question { margin:0; }
.pg-confirm-notice strong { font-weight:var(--g-kit-font-weight-bold, 800); }
.pg-confirm-actions { display:flex; flex-direction:column; gap:8px; }
.pg-confirm-actions :deep(.btn) { width:100%; }
.pg-approval-success-art { display:flex; justify-content:center; margin:0 0 24px; }
.pg-approval-success-title { margin:0; color:var(--g-kit-black-80, #252528); font-size:20px; font-weight:var(--g-kit-font-weight-bold, 800); line-height:30px; }
.pg-approval-success-copy { margin:8px 0 0; color:var(--g-kit-black-60, #58585b); font-size:16px; font-weight:var(--g-kit-font-weight-normal, 600); line-height:24px; }
:global(.modal.custom-modal.pg-approval-confirmation .custom-modal-footer) { padding-top:0; border-top:0; }
:global(.modal.custom-modal.pg-approval-success .custom-modal-body) { padding-bottom:8px; }
</style>
