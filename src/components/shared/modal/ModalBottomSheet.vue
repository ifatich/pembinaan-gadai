<script setup lang="ts">
/**
 * @file ModalBottomSheet.vue
 * @description Official Kitvue Modal / BottomSheet responsive hybrid component.
 * On desktop (>= 768px), it presents as a centered Pegadaian modal.
 * On mobile (< 768px), it automatically adapts as an accessible bottom-sheet modal.
 */
import { useMediaQuery } from '@vueuse/core'
import CustomModal from 'kitvue-public/src/components/Modal/CustomModal.vue'

defineOptions({ name: 'ModalBottomSheet' })

const props = withDefaults(
  defineProps<{
    title?: string
    size?: string
    persistent?: boolean
    centered?: boolean
    scrollable?: boolean
    showCloseButton?: boolean
    hideDivider?: boolean
    useBottomSheet?: boolean
  }>(),
  {
    title: '',
    size: 'lg',
    persistent: false,
    centered: true,
    scrollable: false,
    showCloseButton: true,
    hideDivider: false,
    useBottomSheet: undefined,
  },
)

const model = defineModel<boolean>({ default: false })
const isMobile = useMediaQuery('(max-width: 768px)')
</script>

<template>
  <CustomModal
    class="sprint-modal-sheet"
    v-model="model"
    :title="props.title"
    :size="props.size"
    :persistent="props.persistent"
    :centered="props.centered"
    :scrollable="props.scrollable"
    :showCloseButton="props.showCloseButton"
    :hideDivider="props.hideDivider"
    :useBottomSheet="props.useBottomSheet !== undefined ? props.useBottomSheet : isMobile"
  >
    <template #body>
      <slot name="body">
        <slot />
      </slot>
    </template>
    <template #footer v-if="$slots.footer">
      <slot name="footer" />
    </template>
  </CustomModal>
</template>

<style scoped>
:global(.sprint-modal-sheet .modal-content .modal-body) { padding:0; }
:global(.sprint-modal-sheet .modal-content) { border:0; border-radius:12px; }
:global(.sprint-modal-sheet .custom-modal-header) { min-height:59px; padding:16px; }
:global(.modal.custom-modal.sprint-modal-sheet .custom-modal-header:not(:has(h5))) { min-height:40px; justify-content:flex-end; padding:16px 16px 0; }
:global(.modal.custom-modal.sprint-modal-sheet.hide-divider .custom-modal-body) { padding-top:10px; }
/* Override Kitvue's more specific modal heading rule for the shared Figma title style. */
:global(.modal.custom-modal.sprint-modal-sheet .custom-modal-header h5) { color:var(--g-kit-black-80, #252528); font-size:18px; line-height:26px; font-weight:var(--g-kit-font-weight-bold, 800); }
:global(.sprint-modal-sheet .custom-modal-header .btn-close) {
  width:24px; height:24px; padding:0; opacity:1;
  background:url('kitvue-public/src/assets/icon/close.svg') center / 24px 24px no-repeat !important;
}
:global(.sprint-modal-sheet .modal-dialog-scrollable .modal-body) { display:flex; flex-direction:column; overflow:hidden; }
:global(.sprint-modal-sheet .modal-dialog-scrollable .custom-modal-body) { overflow-y:auto; }
/* Kitvue date inputs open a teleported offcanvas on mobile; keep it above
   the modal that contains the input. */
:global(body:has(.sprint-modal-sheet.show) .offcanvas.offcanvas-kit) { z-index:1070; }
@media (min-width:769px) { :global(.sprint-modal-sheet .modal-dialog.modal-sm) { max-width:360px; } }
@media (max-width:768px) {
  :global(.modal.sprint-modal-sheet.bottom-sheet-modal .modal-dialog) {
    min-height:0;
    max-height:calc(100dvh - 16px);
    align-items:flex-end;
  }
  :global(.modal.sprint-modal-sheet.bottom-sheet-modal .modal-content) {
    display:flex;
    flex-direction:column;
    max-height:calc(100dvh - 16px);
    overflow:hidden;
  }
  :global(.modal.sprint-modal-sheet.bottom-sheet-modal .custom-modal-header),
  :global(.modal.sprint-modal-sheet.bottom-sheet-modal .custom-modal-footer) { flex:0 0 auto; }
  :global(.modal.sprint-modal-sheet.bottom-sheet-modal .custom-modal-body) { min-height:0; overflow-y:auto; }
}
/* Kitvue's calendar stylesheet switches back to the inline desktop picker at
   574px, even though the shared modal remains a bottom sheet through 768px.
   Use its offcanvas picker for the whole bottom-sheet range to avoid clipping. */
@media (min-width:574px) and (max-width:768px) {
  :global(.sprint-modal-sheet .calendar-input .desktop) { display:none !important; }
  :global(.sprint-modal-sheet .calendar-input .mobile) { display:block !important; }
}
</style>
