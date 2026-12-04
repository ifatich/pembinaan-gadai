<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GButton, GDropdown, GInputSmallDate, GModalBottomSheet, GTextArea } from '@/components'
import SubmissionSuccessIllustration from '@/components/shared/illustration/SubmissionSuccessIllustration.vue'
import { saveCaseRecords } from '../shared/storage/prototypeStorage'
import { getSessionUser } from '@/services/authService'
import { delegationSenderFromUser } from './delegationStorage'

const open = defineModel<boolean>({ default: false })
const props = defineProps<{ caseIds: string[] }>()
const emit = defineEmits<{ saved: [] }>()
const officer = ref('')
const date = ref('')
const note = ref('')
const confirm = ref(false)
const success = ref(false)
const submitted = ref(false)
const officers = [
  'POJ12532 - Agung Sedayu - CP Pasar Senen',
  'POJ35724 - Robi Handoyo - CP Pasar Senen',
  'POJ82691 - Lukman Afrizal - CP Pasar Senen',
  'POJ16024 - Lucy Wiriyono - CP Pasar Senen',
].map(label => ({ label, value: label }))
const canSubmit = computed(() => Boolean(officer.value && date.value))

watch(success, value => {
  if (!value) {
    officer.value = ''
    date.value = ''
    note.value = ''
    submitted.value = false
  }
})

function review() {
  submitted.value = true
  if (!canSubmit.value) return
  open.value = false
  confirm.value = true
}

function save() {
  saveCaseRecords(localStorage, 'delegasi', props.caseIds, { officer: officer.value, date: date.value, note: note.value, sender: delegationSenderFromUser(getSessionUser()) })
  confirm.value = false
  success.value = true
  emit('saved')
}
</script>

<template>
  <GModalBottomSheet v-model="open" title="Delegasi Pembinaan" size="md" class="pg-delegation-dialog">
    <template #body>
      <div class="pg-delegation-fields">
        <GDropdown v-model="officer" label="Petugas Pembinaan" placeholder="Pilih petugas pembinaan" :items="officers" item-value="value" item-text="label" required :is-checked="submitted" error="Pilih petugas pembinaan" />
        <GInputSmallDate v-model="date" title="Tanggal Permintaan Pembinaan" placeholder="Pilih tanggal" format-type="short" />
        <p v-if="submitted && !date" class="pg-delegation-error" role="alert">Pilih tanggal permintaan pembinaan.</p>
        <GTextArea v-model="note" label="Catatan (opsional)" placeholder="Masukkan catatan" />
      </div>
    </template>
    <template #footer><GButton label="Delegasi Pembinaan" type="primary" size="md" class="w-100" @click="review" /></template>
  </GModalBottomSheet>
  <GModalBottomSheet v-model="confirm" title="Konfirmasi" size="sm" class="pg-delegation-confirm">
    <template #body><p class="pg-delegation-confirm__copy">Apakah Anda yakin ingin melakukan delegasi pembinaan Nasabah kepada <strong>{{ officer }}</strong>?</p></template>
    <template #footer>
      <div class="pg-delegation-actions">
        <GButton label="Cek Kembali" type="neutral" size="md" @click="confirm = false; open = true" />
        <GButton label="Ya, Delegasi Pembinaan" type="primary" size="md" @click="save" />
      </div>
    </template>
  </GModalBottomSheet>
  <GModalBottomSheet v-model="success" size="sm" hide-divider class="pg-delegation-success">
    <template #body>
      <div class="pg-delegation-illustration"><SubmissionSuccessIllustration /></div>
      <h2>Berhasil Tersimpan</h2>
      <p>Delegasi pembinaan Nasabah kepada <strong>{{ officer }}</strong> berhasil</p>
    </template>
    <template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="success = false" /></template>
  </GModalBottomSheet>
</template>

<style scoped>
.pg-delegation-fields { display:flex; flex-direction:column; gap:24px; }
.pg-delegation-fields :deep(.group-input) { width:100%; margin-bottom:0; }
.pg-delegation-error { color:var(--g-kit-red-50, #ae1e22); font-size:12px; margin:-16px 0 0; }
.pg-delegation-actions { display:flex; flex-direction:column; gap:8px; }
.pg-delegation-actions :deep(.btn) { width:100%; }
.pg-delegation-confirm__copy { font-size:14px; line-height:20px; }
:global(.modal.custom-modal.pg-delegation-confirm .custom-modal-footer) { padding-top:0; border-top:0; }
.pg-delegation-illustration { display:flex; justify-content:center; margin-bottom:24px; }
h2 { color:var(--g-kit-black-80, #252528); font-size:20px; line-height:30px; font-weight:800; }
p { color:var(--g-kit-black-60, #58585b); margin:0; }
:global(.pg-delegation-dialog .modal-dialog) { max-width:564px; }
/* CustomModal places its header, content and footer inside Bootstrap's
   modal-body. Make that element the flex container so only the content scrolls. */
:global(.modal.custom-modal.pg-delegation-dialog .modal-content) { max-height:calc(100dvh - 32px); overflow:hidden; }
:global(.modal.custom-modal.pg-delegation-dialog .modal-body) { display:flex; flex-direction:column; min-height:0; max-height:calc(100dvh - 32px); overflow:hidden; }
:global(.modal.custom-modal.pg-delegation-dialog .custom-modal-header),
:global(.modal.custom-modal.pg-delegation-dialog .custom-modal-footer) { flex:0 0 auto; }
:global(.modal.custom-modal.pg-delegation-dialog .custom-modal-body) { flex:0 1 auto; min-height:0; overflow-y:auto; }
/* While Kitvue's desktop calendar is open, allow its absolute popup through
   every clipping ancestor. Restore body scrolling as soon as it closes. */
@media (min-width:769px) {
  :global(.modal.custom-modal.pg-delegation-dialog:has(.desktop .input-group.active) .modal-content),
  :global(.modal.custom-modal.pg-delegation-dialog:has(.desktop .input-group.active) .modal-body),
  :global(.modal.custom-modal.pg-delegation-dialog:has(.desktop .input-group.active) .custom-modal-body) { overflow:visible; }
  .pg-delegation-fields :deep(.desktop .content-date) { z-index:1060; }
  .pg-delegation-fields :deep(.desktop .content-date > .card) { max-width:min(360px, calc(100vw - 48px)); }
}
@media (max-width:768px) { :global(.pg-delegation-dialog .modal-dialog) { max-width:100%; } }
</style>
