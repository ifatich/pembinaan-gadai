<script setup lang="ts">
import { onMounted, ref } from 'vue'
import FilePickerLG from 'kitvue-public/src/components/Filepicker/FilePickerLG.vue'

const props = defineProps<{ label: string; fieldKey: string }>()
const emit = defineEmits<{ change: [file: File | null] }>()
const root = ref<HTMLElement | null>(null)
const error = ref('')

// Kitvue's picker currently assigns the same id to every instance.
onMounted(() => {
  const input = root.value?.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) return
  input.id = `survey-photo-${props.fieldKey}`
  input.setAttribute('aria-label', props.label)
  input.removeAttribute('multiple')
})

function onFile(file: File) {
  if (!file.type.startsWith('image/')) {
    error.value = 'Pilih berkas gambar.'
    emit('change', null)
    return
  }
  error.value = ''
  emit('change', file)
}
</script>

<template>
  <div ref="root" class="pg-photo-field" @change.capture="emit('change', null)" @drop.capture="emit('change', null)">
    <label :for="`survey-photo-${fieldKey}`">{{ label }}</label>
    <FilePickerLG :unique-key="fieldKey" :image-only="true" @file-dropped="onFile" @file-removed="emit('change', null)" />
    <small>Maksimal ukuran file 1 MB.</small>
    <p v-if="error" class="pg-photo-field__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.pg-photo-field { min-width:0; }
.pg-photo-field label { display:block; color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:var(--g-kit-font-weight-bold, 800); line-height:20px; }
.pg-photo-field :deep(.custom-file-upload) { height:160px; min-height:160px; margin-top:4px; border-width:1px; }
.pg-photo-field :deep(.custom-file-upload__box-input-file) { inset:0; width:100%; height:100%; }
.pg-photo-field small { display:block; margin-top:4px; color:var(--g-kit-black-60, #58585b); font-size:12px; line-height:18px; }
.pg-photo-field__error { margin:4px 0 0; color:var(--g-kit-red-50, #ae1e22); font-size:12px; }
</style>
