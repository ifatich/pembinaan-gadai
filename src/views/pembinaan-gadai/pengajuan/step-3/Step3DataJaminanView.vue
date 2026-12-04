<script setup lang="ts">
import { inject, ref } from 'vue'
import { GAlert, GButton } from '@/components'
import ModuleSectionCard from '@/components/shared/card/ModuleSectionCard.vue'
import PembinaanGadaiCollateralFormModal from '@/components/modules/pembinaan-gadai/PembinaanGadaiCollateralFormModal.vue'
import { PembinaanGadaiCollateralTable } from '@/components/modules/pembinaan-gadai'
import { pembinaanGadaiFlowKey, type PembinaanGadaiCollateral } from '../pembinaanGadaiFlow'

const flow = inject(pembinaanGadaiFlowKey)
if (!flow) throw new Error('PembinaanGadai flow context is unavailable')

const showModal = ref(false)
const editingIndex = ref<number | null>(null)
const editingCollateral = ref<PembinaanGadaiCollateral | null>(null)

const openAddModal = () => {
  editingIndex.value = null
  editingCollateral.value = null
  showModal.value = true
}

const openEditModal = (index: number) => {
  editingIndex.value = index
  editingCollateral.value = flow.collaterals.value[index] ?? null
  showModal.value = true
}

const saveCollateral = (collateral: PembinaanGadaiCollateral) => {
  if (editingIndex.value === null) flow.collaterals.value.push(collateral)
  else flow.collaterals.value.splice(editingIndex.value, 1, collateral)
}

const removeCollateral = (index: number) => {
  flow.collaterals.value.splice(index, 1)
}

</script>

<template>
  <div class="form-content pembinaan-gadai-collateral-content">
    <ModuleSectionCard title="Data Jaminan" class="pembinaan-gadai-collateral-card">
      <GAlert
        v-if="!flow.collaterals.value.length"
        class="pembinaan-gadai-collateral-required variant"
        label="Tambahkan minimal satu data jaminan untuk melanjutkan."
        color="light-blue"
        variant="info"
      />

      <PembinaanGadaiCollateralTable
        :items="flow.collaterals.value"
        @edit="openEditModal"
        @remove="removeCollateral"
      />

      <div class="pembinaan-gadai-collateral-add">
        <GButton label="Tambah Jaminan" type="outline" size="md" @click="openAddModal" />
      </div>
    </ModuleSectionCard>

    <PembinaanGadaiCollateralFormModal
      v-model="showModal"
      :rubric="flow.fields.value.rubrikMarhun"
      :is-mobile="flow.isMobile.value"
      :initial-collateral="editingCollateral"
      @save="saveCollateral"
    />
  </div>
</template>

<style scoped lang="scss">
.pembinaan-gadai-collateral-card {
  min-height: 640px;
  min-width: 0;
  max-width: 100%;
  margin-bottom: 0;
  padding: 24px;

  :deep(.section-collapse__content) {
    padding-top: 16px;
  }

  @media (max-width: 767px) {
    min-height: 0;
    padding: 16px;
  }
}

.pembinaan-gadai-collateral-add {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;

  :deep(.btn-outline) {
    min-width: 200px;
    height: 40px;
    border-color: var(--g-kit-lime-50, #00ab4e);
    color: var(--g-kit-lime-50, #00ab4e);
  }
}

@media (max-width: 767px) {
  .pembinaan-gadai-collateral-card {
    border-radius: 0;
  }

  .pembinaan-gadai-collateral-add :deep(.btn-outline) {
    width: 100%;
  }
}
</style>
