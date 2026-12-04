<script setup lang="ts">
import { GAlert } from '@/components'
import ModuleSectionCard from '@/components/shared/card/ModuleSectionCard.vue'
import { formatRupiah, loansFor, totalAppraisalFor, type PembinaanCase } from '../shared/data/prototypeData'
defineProps<{ customer: PembinaanCase }>()
</script>

        <template>
          <ModuleSectionCard title="Data Nasabah" class="pg-profile-section pg-profile">
          <GAlert class="variant" color="light-blue" variant="info" label="Jika terdapat perubahan data nasabah, silakan lakukan update data pada aplikasi PASSION." />
          <dl class="pg-profile-grid">
            <div v-for="item in [['NIK', '1234 5678 9012 3456'], ['CIF', customer.cif], ['Nama', customer.name], ['Jenis Kelamin', 'Perempuan'], ['Nomor Telepon', customer.phone], ['Alamat', 'Jl. Salemba No. 10 RT. 005 RW. 001 Cikini, Menteng, Jakarta Pusat, DKI Jakarta']]" :key="item[0]"><dt>{{ item[0] }}</dt><dd>: {{ item[1] }}</dd></div>
          </dl>
          </ModuleSectionCard>
          <ModuleSectionCard title="Detail Kredit" class="pg-profile-section pg-profile-section--divided">
          <dl class="pg-profile-grid">
            <div v-for="item in [['Jumlah Nomor Kredit', String(customer.loanCount)], ['Outlet', customer.outlet === 'atrium' ? 'UPC Atrium Senen' : 'CP Pasar Senen'], ['Tanggal Jatuh Tempo Terdekat', customer.dueDate], ['Jumlah Uang Pinjaman', formatRupiah(customer.totalExposure, true)], ['Jumlah Uang Pinjaman yang akan Jatuh Tempo dalam 14 hari', formatRupiah(loansFor(customer).filter(loan => loan.creditType === 'Jatuh Tempo dalam 14 Hari').reduce((total, loan) => total + loan.amount, 0), true)], ['Total Taksiran', formatRupiah(totalAppraisalFor(customer), true)]]" :key="item[0]"><dt>{{ item[0] }}</dt><dd>: {{ item[1] }}</dd></div>
          </dl>
          </ModuleSectionCard>
        </template>

<style scoped lang="scss">
@use './survey-layout.scss';
</style>
