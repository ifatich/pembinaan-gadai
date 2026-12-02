<script setup lang="ts">
import { GBadge } from '@/components'
import type { PembinaanCase } from '../data/prototypeData'

defineProps<{ status: PembinaanCase['coachingStatus'] }>()
</script>

<template>
  <GBadge class="pg-coaching-status" :type="status === 'Sudah Dibina' ? 'primary' : 'secondary'" :label="status" />
</template>

<style scoped>
.pg-coaching-status { display:inline-flex; width:max-content; align-items:center; padding:3px 10px; border-radius:4px; font-size:12px; font-weight:var(--g-kit-font-weight-bold, 800); line-height:18px; white-space:nowrap; }
.pg-coaching-status.badge-primary { background:var(--g-kit-lime-10, #e6f6ea); color:var(--g-kit-lime-50, #00ab4e); }
.pg-coaching-status.badge-secondary { background:var(--g-kit-orange-10, #fbf2e9); color:var(--g-kit-orange-50, #e07e26); }
</style>
