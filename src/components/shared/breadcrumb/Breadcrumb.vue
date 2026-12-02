<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
type BreadcrumbItem = string | { label: string; to?: string }

withDefaults(defineProps<{ items: BreadcrumbItem[] }>(), { items: () => [] })
</script>

<template>
  <nav class="app-breadcrumb" aria-label="Breadcrumb">
    <ol class="breadcrumb">
      <li v-for="(item, index) in items" :key="index" class="breadcrumb-item" :class="{ active: index === items.length - 1 }">
        <RouterLink v-if="typeof item !== 'string' && item.to && index !== items.length - 1" :to="item.to">{{ item.label }}</RouterLink>
        <span v-else :aria-current="index === items.length - 1 ? 'page' : undefined">{{ typeof item === 'string' ? item : item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.app-breadcrumb {
  display: flex;
  align-items: center;
  width: 100%;
  height: auto;
  min-width: 0;
  box-sizing: border-box;
  border-bottom: 1px solid var(--g-kit-black-20, #eeeeef);
}

.app-breadcrumb :deep(.breadcrumb) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
}

.app-breadcrumb :deep(.breadcrumb-item) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--g-kit-black-80);
  font-size: var(--g-kit-font-size-sigma);
  font-weight: var(--g-kit-font-weight-normal);
  line-height: var(--g-kit-line-height-sigma);
}

.app-breadcrumb :deep(.breadcrumb-item a) {
  color: var(--g-kit-lime-50);
  text-decoration: none;
}

.app-breadcrumb :deep(.breadcrumb-item:not(.active)) {
  color: var(--g-kit-lime-50);
}

.app-breadcrumb :deep(.breadcrumb-item a:hover) {
  text-decoration: underline;
}

.app-breadcrumb :deep(.breadcrumb-item.active) {
  color: var(--g-kit-black-80);
}

.app-breadcrumb :deep(.breadcrumb-item + .breadcrumb-item::before) {
  color: var(--g-kit-black-40);
  font-size: var(--g-kit-font-size-kappa);
  line-height: var(--g-kit-line-height-kappa);
}
</style>
