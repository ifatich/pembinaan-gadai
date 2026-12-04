<script setup lang="ts">
import { computed } from 'vue'
import { GButton, GModalBottomSheet } from '@/components'
import customerPhoto from '@/assets/figma/pembinaan-riwayat/nasabah.png'
import goldPhoto from '@/assets/figma/pembinaan-riwayat/emas.png'
import businessPhoto from '@/assets/figma/pembinaan-riwayat/usaha.png'

const open = defineModel<boolean>({ default: false })
const props = defineProps<{ officer: string; date: string; highExposure: boolean; exampleOutcome?: string; inspection?: boolean; collateral?: Array<{ number: string; name: string }>; inspectionResult?: { conformity: string; notes: string } | null; survey?: { activities?: string[]; appraisal?: string; condition?: string; outcome?: string; commitmentDate?: string; notes?: string; business?: Record<string, string>; photoSetKey?: string | null } | null }>()
const savedPhotos = computed(() => {
  if (!props.survey?.photoSetKey) return []
  try { return Object.values(JSON.parse(localStorage.getItem(props.survey.photoSetKey) || '{}') as Record<string, string>) } catch { return [] }
})
const rows = computed(() => [
  ['Tanggal Aktivitas', props.date],
  ['Pejabat Pembina Kredit', props.officer],
  ...(props.highExposure ? [['Jenis Aktivitas', 'Pembinaan']] : []),
  ['Aktivitas Pembinaan', props.survey ? props.survey.activities?.join(', ') || '-' : 'Menghubungi nasabah dengan telepon atau video call, Mengunjungi tempat tinggal nasabah'],
  ...(props.highExposure && (!props.survey || props.survey.business) ? [
    ['Keadaan Usaha/Ekonomi', props.survey?.business?.economy || 'Usaha / Ekonomi meningkat (terjadi penambahan omset, penghasilan, dan cashflow)'],
    ['Aspek Sumber Daya Manusia', props.survey?.business?.workforce || 'Usaha memiliki karyawan > 2 orang'],
    ['Aspek Pengembangan dan Tujuan', props.survey?.business?.development || 'Jumlah tempat usaha masih sama saat pencairan kredit'],
    ['Aspek Pemasaran', props.survey?.business?.marketing || 'Usaha berjualan secara konvensional'],
    ['Aspek Legalitas', props.survey?.business?.legal || 'Memiliki PIRT / BPOM'],
  ] : []),
  ['Taksiran Nilai Agunan', props.survey ? props.survey.appraisal || '-' : 'Taksiran nilai agunan masih sama dengan kondisi awal permohonan kredit'],
  ['Kondisi Barang Jaminan', props.survey ? props.survey.condition || '-' : 'Masih lengkap & kondisi baik'],
  ['Catatan Pembinaan', props.survey ? props.survey.outcome || '-' : props.exampleOutcome || 'Nasabah ingin mengajukan perpanjangan'],
  ['Tanggal Komitmen Nasabah', props.survey ? props.survey.commitmentDate || '-' : '20 Agustus 2026'],
])
</script>

<template>
  <GModalBottomSheet v-model="open" title="Lihat Detail" size="md" scrollable class="pg-history-dialog">
    <template #body>
      <template v-if="inspection">
        <dl class="pg-history-details">
          <div class="pg-history-details__row"><dt>Tanggal Aktivitas</dt><dd>: {{ date }}</dd></div>
          <div class="pg-history-details__row"><dt>Pejabat Pembina Kredit</dt><dd>: {{ officer }}</dd></div>
        </dl>
        <h3 class="pg-inspection-title">Kondisi &amp; Keberadaan Barang Jaminan</h3>
        <div class="pg-inspection-scroll pg-horizontal-scroll" role="region" aria-label="Tabel barang jaminan" tabindex="0">
          <table class="pg-inspection-table"><thead><tr><th>No</th><th>Nomor Kredit</th><th>Barang Jaminan</th></tr></thead><tbody><tr v-for="(item, index) in collateral" :key="index"><td>{{ index + 1 }}</td><td>{{ item.number }}</td><td>{{ item.name }}</td></tr></tbody></table>
        </div>
        <dl class="pg-history-details pg-inspection-notes"><div class="pg-history-details__row"><dt>Kesesuaian Isi Barang Jaminan</dt><dd>: {{ inspectionResult?.conformity || 'Sesuai' }}</dd></div><div class="pg-history-details__row"><dt>Catatan Penting</dt><dd>: {{ inspectionResult?.notes || 'Pembinaan gadai sudah dilakukan' }}</dd></div></dl>
      </template>
      <dl v-else class="pg-history-details">
        <div v-for="[label, value] in rows" :key="label" class="pg-history-details__row">
          <dt>{{ label }}</dt><dd>: {{ value }}</dd>
        </div>
        <div v-if="highExposure && (!survey || savedPhotos.length)" class="pg-history-details__row">
          <dt>Foto Dokumentasi</dt>
          <dd class="pg-history-details__photos">
            <template v-if="survey"><img v-for="(photo, index) in savedPhotos" :key="index" :src="photo" :alt="`Dokumentasi survey ${index + 1}`" /></template>
            <template v-else><img :src="customerPhoto" alt="Dokumentasi nasabah" />
            <div class="pg-history-details__gold"><img :src="goldPhoto" alt="Dokumentasi barang jaminan" /></div>
            <img :src="businessPhoto" alt="Dokumentasi tempat usaha" /></template>
          </dd>
        </div>
        <div class="pg-history-details__row"><dt>Catatan Penting</dt><dd>: {{ survey ? survey.notes || '-' : 'Pembinaan gadai sudah dilakukan' }}</dd></div>
      </dl>
    </template>
    <template #footer><GButton label="Mengerti" type="primary" size="md" class="w-100" @click="open = false" /></template>
  </GModalBottomSheet>
</template>

<style scoped>
.pg-inspection-title { margin:24px 0 8px; font-size:16px; font-weight:800; line-height:24px; }
.pg-inspection-scroll { overflow:auto; border:1px solid var(--g-kit-black-20, #eeeeef); border-radius:6px; }
.pg-inspection-table { width:670px; table-layout:fixed; border-collapse:collapse; font-size:14px; line-height:20px; }
.pg-inspection-table th { height:76px; padding:12px 16px; background:var(--g-kit-lime-50, #00ab4e); color:white; text-align:left; }
.pg-inspection-table th:first-child { width:66px; }
.pg-inspection-table th:nth-child(2) { width:200px; }
.pg-inspection-table td { height:68px; padding:8px 16px; border:1px solid var(--g-kit-black-20, #eeeeef); }
.pg-inspection-table tr:nth-child(even) td { background:var(--g-kit-black-10, #f8f8f8); }
.pg-inspection-table td:first-child { text-align:center; }
.pg-inspection-notes { margin-top:20px !important; }
.pg-history-details { display:flex; flex-direction:column; gap:16px; margin:0; }
.pg-history-details__row { display:grid; grid-template-columns:200px minmax(0,1fr); gap:12px; color:var(--g-kit-black-80, #252528); font-size:16px; line-height:24px; }
.pg-history-details dt { font-weight:var(--g-kit-font-weight-bold, 800); }
.pg-history-details dd { margin:0; overflow-wrap:anywhere; }
.pg-history-details__photos { display:flex; flex-direction:column; gap:12px; }
.pg-history-details__photos > img, .pg-history-details__gold { width:180px; height:120px; border:1px solid var(--g-kit-black-20, #eeeeef); border-radius:12px; object-fit:cover; overflow:hidden; }
.pg-history-details__gold img { display:block; width:186px; height:186px; max-width:none; margin:-15px 0 0 -6px; object-fit:cover; }
:global(.pg-history-dialog .modal-dialog) { max-width:564px; }
@media (max-width:768px) {
  :global(.pg-history-dialog .modal-dialog) { max-width:100%; }
  .pg-history-details__row { grid-template-columns:minmax(110px, 38%) minmax(0, 1fr); font-size:14px; line-height:20px; }
  .pg-history-details__photos > img, .pg-history-details__gold { max-width:100%; }
}
</style>
