<script setup lang="ts">
withDefaults(defineProps<{ label: string; options?: number[] }>(), { options: () => [10, 25, 50] })
const model = defineModel<number>({ required: true })
</script>

<template>
  <label class="pg-row-count">
    <span>Lihat</span>
    <select v-model.number="model" :aria-label="label">
      <option v-for="option in options" :key="option" :value="option">{{ option }}</option>
    </select>
    <span>baris</span>
  </label>
</template>

<style scoped>
.pg-row-count { display:flex; align-items:center; gap:8px; color:var(--g-kit-black-80, #252528); font-size:14px; font-weight:600; }
.pg-row-count select { box-sizing:border-box; width:52px; height:24px; padding:0 2px 0 4px; border:1px solid var(--g-kit-black-40, #bbbdc0); border-radius:4px; background:var(--g-kit-white, #fff); color:inherit; font:inherit; }
</style>
