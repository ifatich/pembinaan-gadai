<script setup lang="ts">
import { usePembinaanRole } from '../shared/composables/usePembinaanRole'
import PembinaanGadaiSurveyPage from './PembinaanGadaiSurveyPage.vue'
import CollateralInspectionSurveyPage from './CollateralInspectionSurveyPage.vue'
const { isPengelolaAgunan } = usePembinaanRole()
</script>
<template>
  <CollateralInspectionSurveyPage v-if="isPengelolaAgunan" />
  <PembinaanGadaiSurveyPage v-else />
</template>
