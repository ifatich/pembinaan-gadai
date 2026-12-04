<script setup lang="ts">
import { computed, ref } from 'vue'
import { defineComponent, h } from 'vue'
import { useRouter } from 'vue-router'
import SprintNavbar from '@/components/shared/admin-layout/SprintNavbar.vue'
import { useAppAlert } from '@/hooks/useAppAlert'
import { usePembinaanRole } from '@/views/pembinaan-gadai/shared/composables/usePembinaanRole'
import img4 from '@/assets/figma/entrypoint/img4.svg'
import img7 from '@/assets/figma/entrypoint/img7.svg'
import imgGroup from '@/assets/figma/entrypoint/imgGroup.svg'
import imgGroup1 from '@/assets/figma/entrypoint/imgGroup1.svg'
import imgGroup2 from '@/assets/figma/entrypoint/imgGroup2.svg'
import imgGroup3 from '@/assets/figma/entrypoint/imgGroup3.svg'
import imgGroup4 from '@/assets/figma/entrypoint/imgGroup4.svg'
import imgGroup5 from '@/assets/figma/entrypoint/imgGroup5.svg'
import imgGroup8 from '@/assets/figma/entrypoint/imgGroup8.svg'
import imgGroup9 from '@/assets/figma/entrypoint/imgGroup9.svg'
import imgGroup10 from '@/assets/figma/entrypoint/imgGroup10.svg'
import imgGroup11 from '@/assets/figma/entrypoint/imgGroup11.svg'
import imgGroup12 from '@/assets/figma/entrypoint/imgGroup12.svg'
import imgGroup1321315825 from '@/assets/figma/entrypoint/imgGroup1321315825.svg'
import imgGroup1321315826 from '@/assets/figma/entrypoint/imgGroup1321315826.svg'
import imgGroup1321316759 from '@/assets/figma/entrypoint/imgGroup1321316759.svg'
import imgGroup1321316760 from '@/assets/figma/entrypoint/imgGroup1321316760.svg'
import imgGroup1321316761 from '@/assets/figma/entrypoint/imgGroup1321316761.svg'
import imgGroup1321316762 from '@/assets/figma/entrypoint/imgGroup1321316762.svg'
import imgGroup626134 from '@/assets/figma/entrypoint/imgGroup626134.svg'
import imgGroup626136 from '@/assets/figma/entrypoint/imgGroup626136.svg'
import imgGroup626426 from '@/assets/figma/entrypoint/imgGroup626426.svg'
import imgIconModulPk from '@/assets/figma/entrypoint/imgIconModulPk.svg'
import imgIconModulPk1 from '@/assets/figma/entrypoint/imgIconModulPk1.svg'
import imgIconModulPk2 from '@/assets/figma/entrypoint/imgIconModulPk2.svg'
import imgIconSystemChevron from '@/assets/figma/entrypoint/imgIconSystemChevron.svg'
import imgIconSystemChevron1 from '@/assets/figma/entrypoint/imgIconSystemChevron1.svg'
import imgList from '@/assets/figma/entrypoint/imgList.svg'
import imgVector from '@/assets/figma/entrypoint/imgVector.svg'
import imgTaskLine from '@/assets/figma/entrypoint/imgLine5.svg'

const router = useRouter()
const { showAlert } = useAppAlert()
const { profileRole, withRole, homeMenu } = usePembinaanRole()
const isFavoriteEditing = ref(false)
const hasFavorite = ref(false)

type ModuleTile = {
  label: string
  icon: 'register' | 'approve' | 'delegate' | 'history'
  to?: string
}

const allModuleTiles: ModuleTile[] = [
  { label: 'Daftar Pembinaan Gadai', icon: 'register', to: '/pembinaan-gadai' },
  { label: 'Persetujuan Pembinaan Gadai', icon: 'approve', to: '/persetujuan-pembinaan-gadai' },
  { label: 'Delegasi Pembinaan Gadai', icon: 'delegate', to: '/delegasi-pembinaan-gadai' },
  { label: 'Riwayat Pembinaan Gadai', icon: 'history', to: '/riwayat-pembinaan-gadai' },
]
const moduleTiles = computed(() => allModuleTiles.filter(tile => homeMenu.value.includes(tile.icon)))

const taskItems: Array<{ label: string; count: string; icon: 'topup' | 'gadai' | 'repeat'; to?: string }> = [
  { label: 'Topup Kredit', count: '12', icon: 'topup' },
  { label: 'Pengajuan Gadai', count: '8', icon: 'gadai', to: '/pengajuan-gadai' },
  { label: 'Repeat Order Kredit', count: '20', icon: 'repeat' },
] as const

const unavailable = (label: string) => {
  showAlert({ label: `${label} belum tersedia di prototype ini.`, variant: 'info' })
}

const openTask = (item: (typeof taskItems)[number]) => {
  if (item.to) {
    void router.push(item.to)
    return
  }
  unavailable(item.label)
}

const searchItems = computed(() => [
  {
    group: 'Pembinaan Gadai',
    label: 'Daftar Pembinaan Gadai',
    icon: imgIconModulPk,
    to: withRole('/pembinaan-gadai'),
  },
])

const moduleImage = {
  backdrop: imgIconModulPk,
  backdropAlt: imgIconModulPk1,
  backdropApprove: imgIconModulPk2,
  list: imgList,
  line: imgGroup1321316759,
  lineApprove: imgGroup1321316760,
  approveCheck: imgGroup626426,
  handLeft: imgGroup1321315826,
  handRight: imgGroup1321315825,
  handScale: imgGroup1321316761,
  handDelegate: imgGroup1321316762,
  lineBase: imgGroup,
  lineBaseApprove: imgGroup1,
  lineBaseHistory: imgGroup2,
  lineBaseDelegate: imgGroup3,
  delegateMark: imgGroup4,
  delegateSmall: imgGroup5,
}

const iconLayers: Record<string, Array<{ src: string; style: Record<string, string> }>> = {
  register: [
    { src: moduleImage.backdrop, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.backdropAlt, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.list, style: { left: '14.86px', top: '12.13px' } },
    { src: moduleImage.line, style: { left: '20.13px', top: '21.41px' } },
    { src: moduleImage.lineBase, style: { left: '18.72px', top: '33.32px' } },
  ],
  approve: [
    { src: moduleImage.backdrop, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.backdropApprove, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.lineApprove, style: { left: '15.44px', top: '15.36px' } },
    { src: moduleImage.lineBaseApprove, style: { left: '11.51px', top: '35.45px' } },
    { src: moduleImage.approveCheck, style: { left: '31.43px', top: '6.17px', transform: 'rotate(8deg)' } },
  ],
  delegate: [
    { src: moduleImage.backdrop, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.backdropAlt, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.handLeft, style: { left: '9.36px', top: '8.71px', transform: 'scaleX(-1)' } },
    { src: moduleImage.handScale, style: { left: '17.92px', top: '19.58px' } },
    { src: moduleImage.handRight, style: { left: '9.70px', top: '19.10px', transform: 'scaleX(-1)' } },
    { src: moduleImage.lineBaseHistory, style: { left: '21.32px', top: '36.41px', transform: 'scaleX(-1)' } },
  ],
  history: [
    { src: moduleImage.backdrop, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.backdropAlt, style: { width: '56px', height: '56px', left: '0', top: '0' } },
    { src: moduleImage.handDelegate, style: { left: '16.04px', top: '15.46px' } },
    { src: moduleImage.lineBaseDelegate, style: { left: '12.47px', top: '35.55px' } },
    { src: moduleImage.delegateMark, style: { left: '32.68px', top: '8.90px' } },
    { src: moduleImage.delegateSmall, style: { left: '35.61px', top: '11.81px' } },
  ],
}

const ModuleIllustration = defineComponent({
  name: 'ModuleIllustration',
  props: { kind: { type: String, required: true } },
  setup(props) {
    return () => h('span', { class: 'module-illustration', 'aria-hidden': 'true' }, (iconLayers[props.kind] ?? []).map((layer, index) => h('img', {
      key: `${props.kind}-${index}`,
      src: layer.src,
      alt: '',
      class: 'module-illustration__layer',
      style: { position: 'absolute', maxWidth: 'none', height: 'auto', ...layer.style },
    })))
  },
})
</script>

<template>
  <div class="entry-dashboard">
    <div class="entry-dashboard__background" aria-hidden="true">
      <img class="entry-dashboard__pattern entry-dashboard__pattern--one" :src="imgGroup8" alt="">
      <img class="entry-dashboard__pattern entry-dashboard__pattern--two" :src="imgGroup9" alt="">
      <span class="entry-dashboard__watermark" />
    </div>

    <SprintNavbar
      class="entry-dashboard__navbar"
      embedded
      entry-layout
      fixed
      :profile-role="profileRole"
      :show-auth-toggle="false"
      :show-mobile-bottom-nav="true"
      search-placeholder="Cari (contoh: Pengajuan Mikro)"
      :search-items="searchItems"
      :home-to="withRole('/beranda')"
    />

    <main class="entry-dashboard__main">
      <div class="entry-dashboard__grid">
        <section class="dashboard-card metric-card" aria-labelledby="dashboard-heading">
          <h1 id="dashboard-heading">Dashboard</h1>
          <div class="metric-card__grid">
            <article class="metric metric--osl">
              <div>
                <h2>OSL</h2>
                <p>Per bulan Maret 2026</p>
              </div>
              <div class="metric__value-group">
                <span class="metric__change metric__change--negative">-20%</span>
                <strong>Rp 10 M</strong>
              </div>
            </article>

            <article class="metric metric--omset">
              <div>
                <h2>Omset</h2>
                <p>Per bulan Maret 2026</p>
              </div>
              <div class="metric__value-group">
                <span class="metric__change metric__change--positive">+20%</span>
                <strong>Rp 2,57 M</strong>
              </div>
            </article>

            <article class="metric metric--gold">
              <div>
                <h2>Harga Emas Hari Ini</h2>
                <p>10 Januari 2026</p>
              </div>
              <div class="gold-prices">
                <div class="gold-price">
                  <span class="gold-price__label">Harga Beli <img :src="imgIconSystemChevron" alt="" aria-hidden="true"></span>
                  <strong>Rp 9.150 <small>/ 0,01 gr</small></strong>
                </div>
                <div class="gold-price">
                  <span class="gold-price__label">Harga Jual <img :src="imgIconSystemChevron1" alt="" aria-hidden="true"></span>
                  <strong>Rp 8.648 <small>/ 0,01 gr</small></strong>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section class="dashboard-card tasks-card" aria-labelledby="tasks-heading">
          <div class="tasks-card__heading">
            <h2 id="tasks-heading">Tugasku</h2>
            <span>40</span>
          </div>
          <div class="tasks-card__list">
            <template v-for="(item, index) in taskItems" :key="item.label">
              <button class="task-row" type="button" @click="openTask(item)">
                <span class="task-row__icon" aria-hidden="true">
                  <img v-if="item.icon === 'topup'" :src="img4" alt="">
                  <img v-else-if="item.icon === 'gadai'" :src="img7" alt="">
                  <span v-else class="repeat-icon">
                    <img :src="imgGroup626134" alt="">
                    <img class="repeat-icon__line" :src="imgGroup10" alt="">
                    <img class="repeat-icon__small repeat-icon__small--one" :src="imgGroup11" alt="">
                    <img class="repeat-icon__small repeat-icon__small--two" :src="imgVector" alt="">
                    <img class="repeat-icon__small repeat-icon__small--three" :src="imgGroup12" alt="">
                  </span>
                </span>
                <span class="task-row__label">{{ item.label }}</span>
                <strong>{{ item.count }}</strong>
              </button>
              <img v-if="index < taskItems.length - 1" class="task-row__divider" :src="imgTaskLine" alt="">
            </template>
          </div>
        </section>

        <section class="dashboard-card module-card" aria-labelledby="modules-heading">
          <h2 id="modules-heading">Pembinaan Kredit</h2>
          <div class="module-card__grid">
            <template v-for="tile in moduleTiles" :key="tile.label">
              <RouterLink v-if="tile.to" class="module-tile" :to="withRole(tile.to)">
                <ModuleIllustration :kind="tile.icon" />
                <span>{{ tile.label }}</span>
              </RouterLink>
              <button v-else class="module-tile" type="button" @click="unavailable(tile.label)">
                <ModuleIllustration :kind="tile.icon" />
                <span>{{ tile.label }}</span>
              </button>
            </template>
          </div>
        </section>

        <section class="dashboard-card favorite-card" aria-labelledby="favorite-heading">
          <div class="favorite-card__heading">
            <h2 id="favorite-heading">Menu Favorit</h2>
            <button class="favorite-card__edit" type="button" @click="isFavoriteEditing = !isFavoriteEditing">
              {{ isFavoriteEditing ? 'Selesai' : 'Atur' }}
            </button>
          </div>
          <button
            v-if="!hasFavorite"
            class="favorite-add"
            type="button"
            :aria-label="isFavoriteEditing ? 'Tambah menu favorit' : 'Tambah Pembinaan Gadai ke menu favorit'"
            @click="hasFavorite = true"
          >
            <img :src="imgGroup626136" alt="" aria-hidden="true">
            <span>Tambah<br>Menu</span>
          </button>
          <RouterLink v-else class="favorite-item" :to="withRole('/pembinaan-gadai')">
            <ModuleIllustration kind="register" />
            <span>Daftar Pembinaan Gadai</span>
          </RouterLink>
        </section>
      </div>
    </main>

    <footer class="entry-dashboard__footer">
      Copyright © 2026 PT. Pegadaian. All Rights Reserved.
    </footer>
  </div>
</template>

<style scoped>
.entry-dashboard {
  --entry-ink: var(--g-kit-black-80, #252528);
  --entry-muted: var(--g-kit-black-60, #58585b);
  --entry-green: var(--g-kit-lime-50, #00ab4e);
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  color: var(--entry-ink);
  background: var(--g-kit-black-10, #f8f8f8);
}

.entry-dashboard__background {
  position: absolute;
  z-index: 0;
  inset: 0 0 48px;
  overflow: hidden;
  pointer-events: none;
}

.entry-dashboard__pattern {
  position: absolute;
  top: -560px;
  left: 50%;
  width: 1951.4px;
  height: 1537.95px;
  max-width: none;
  opacity: 0.15;
  transform: translateX(-50%);
}

.entry-dashboard__pattern--two {
  top: 150px;
  transform: translateX(-50%) scaleY(-1);
}

.entry-dashboard__watermark {
  position: absolute;
  right: -210px;
  bottom: -330px;
  width: 610px;
  height: 480px;
  border-radius: 50% 50% 0 0;
  background: linear-gradient(90deg, transparent 0 15%, rgba(0, 77, 67, 0.025) 15% 28%, transparent 28%);
}

.entry-dashboard__main {
  position: relative;
  z-index: 1;
  flex: 1 0 auto;
  width: min(calc(100% - 32px), 1152px);
  margin: 0 auto;
  padding: 24px 0 28px;
  box-sizing: border-box;
}

.entry-dashboard__grid {
  display: grid;
  grid-template-columns: minmax(0, 760fr) minmax(300px, 368fr);
  gap: 24px;
  align-items: start;
}

.dashboard-card {
  min-width: 0;
  border-radius: 12px;
  background: var(--g-kit-white, #fff);
  box-shadow: var(--bb-elevation-1, 0 2px 6px rgba(0, 0, 0, 0.14), 0 0 2px rgba(0, 0, 0, 0.08));
}

.dashboard-card h1,
.dashboard-card h2 {
  margin: 0;
  color: var(--entry-ink);
  font-size: 20px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 30px;
}

.metric-card,
.tasks-card,
.module-card,
.favorite-card {
  padding: 12px 16px 24px;
}

.metric-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metric-card__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.68fr);
  gap: 16px;
}

.metric {
  display: flex;
  min-width: 0;
  height: 144px;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px 14px 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  box-sizing: border-box;
}

.metric h2 {
  font-size: 16px;
  line-height: 24px;
}

.metric p {
  margin: 0;
  color: var(--entry-muted);
  font-size: 12px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 18px;
}

.metric--osl {
  border-color: var(--g-kit-blue-10, #e8f1f9);
  background: linear-gradient(180deg, #e8f1f9 7.64%, rgba(232, 241, 249, 0) 91.32%);
}

.metric--omset {
  border-color: var(--g-kit-pear-10, #f1f8ec);
  background: linear-gradient(180deg, #f1f8ec 4.51%, rgba(241, 248, 236, 0) 91.32%);
}

.metric--gold {
  gap: 16px;
  padding: 10px 16px;
  border-color: var(--g-kit-orange-10, #fbf2e9);
  background: linear-gradient(180deg, #fff9ed 2.43%, rgba(255, 249, 237, 0) 128.82%);
}

.metric__value-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.metric__change {
  display: inline-flex;
  height: 27px;
  align-items: center;
  padding: 0 8px;
  border-radius: 4px;
  background: white;
  font-size: 12px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 18px;
}

.metric__change--negative { color: var(--g-kit-orange-50, #e07e26); }
.metric__change--positive { color: var(--g-kit-lime-50, #00ab4e); }

.metric--osl .metric__value-group strong,
.metric--omset .metric__value-group strong {
  font-size: 30px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 44px;
  white-space: nowrap;
}

.metric--osl .metric__value-group strong { color: var(--g-kit-blue-50, #1868ab); }
.metric--omset .metric__value-group strong { color: var(--g-kit-lime-50, #00ab4e); }

.gold-prices {
  display: flex;
  gap: 16px;
}

.gold-price {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
}

.gold-price__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--entry-muted);
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 20px;
  white-space: nowrap;
}

.gold-price__label img {
  width: 14px;
  height: 14px;
}

.gold-price strong {
  color: var(--entry-ink);
  font-size: 18px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 26px;
  white-space: nowrap;
}

.gold-price small {
  color: var(--entry-muted);
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-normal, 600);
}

.tasks-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 20px;
}

.tasks-card__heading,
.favorite-card__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tasks-card__heading {
  justify-content: flex-start;
  gap: 4px;
}

.tasks-card__heading > span {
  min-width: 18px;
  padding: 2px 3px;
  border-radius: 10px;
  background: var(--g-kit-lime-50, #00ab4e);
  color: white;
  font-size: 10px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 14px;
  text-align: center;
}

.tasks-card__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-row {
  display: flex;
  width: 100%;
  min-height: 45px;
  align-items: center;
  gap: 16px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--entry-ink);
  text-align: left;
  cursor: pointer;
}

.task-row:hover .task-row__label { color: var(--g-kit-broccoli-50, #004d43); }

.task-row__icon {
  position: relative;
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--g-kit-black-10, #f8f8f8);
}

.task-row__icon > img { width: 32px; height: 32px; }

.task-row__label {
  flex: 1;
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 20px;
}

.task-row > strong {
  color: var(--g-kit-lime-50, #00ab4e);
  font-size: 18px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 26px;
}

.task-row__divider {
  width: 100%;
  height: 1px;
}

.repeat-icon,
.repeat-icon img { position: absolute; inset: 0; width: 32px; height: 32px; }
.repeat-icon__line { top: 8px !important; left: 6px !important; width: 19px !important; height: 15px !important; }
.repeat-icon__small { width: 9px !important; height: 9px !important; }
.repeat-icon__small--one { top: 16px !important; left: 19px !important; }
.repeat-icon__small--two { top: 16px !important; left: 18px !important; }
.repeat-icon__small--three { top: 18px !important; left: 20px !important; width: 4px !important; height: 5px !important; }

.module-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-self: start;
  justify-self: start;
  width: min(100%, 368px);
  box-sizing: border-box;
  height: fit-content;
}

.module-card__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 104px));
  gap: 12px;
}

.module-tile {
  display: flex;
  min-height: 124px;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--entry-ink);
  font-family: inherit;
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 20px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}

.module-tile:hover span:last-child { color: var(--g-kit-broccoli-50, #004d43); }
.module-tile:focus-visible,
.task-row:focus-visible,
.favorite-add:focus-visible,
.favorite-item:focus-visible,
.favorite-card__edit:focus-visible { outline: 2px solid var(--g-kit-lime-50, #00ab4e); outline-offset: 3px; }

.module-illustration {
  position: relative;
  display: block;
  width: 56px;
  height: 56px;
  flex: 0 0 56px;
  overflow: hidden;
  border-radius: 50%;
}

.module-illustration__layer {
  position: absolute;
  max-width: none;
  height: auto;
}

.favorite-card {
  display: flex;
  min-height: 190px;
  flex-direction: column;
  gap: 16px;
}

.favorite-card__edit {
  padding: 3px 10px;
  border: 1px solid var(--g-kit-lime-50, #00ab4e);
  border-radius: 4px;
  background: white;
  color: var(--g-kit-lime-50, #00ab4e);
  font-family: inherit;
  font-size: 12px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 18px;
  cursor: pointer;
}

.favorite-add {
  display: flex;
  width: 104px;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--g-kit-lime-50, #00ab4e);
  font-family: inherit;
  font-size: 14px;
  font-weight: var(--g-kit-font-weight-bold, 800);
  line-height: 20px;
  cursor: pointer;
}

.favorite-add img { width: 56px; height: 59px; }

.favorite-item {
  display: flex;
  width: 104px;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--entry-ink);
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  text-decoration: none;
}

.entry-dashboard__footer {
  position: relative;
  z-index: 1;
  display: flex;
  min-height: 48px;
  flex: 0 0 48px;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  border-top: 1px solid var(--g-kit-black-20, #eeeeef);
  background: var(--g-kit-white, #fff);
  box-sizing: border-box;
  color: var(--entry-muted);
  font-size: 16px;
  font-weight: var(--g-kit-font-weight-normal, 600);
  line-height: 24px;
  text-align: center;
}

@media (min-width: 901px) {
  .entry-dashboard__navbar :deep(.sprint-navbar--entry-layout),
  .entry-dashboard__navbar :deep(.sprint-navbar--fixed.sprint-navbar--floating) {
    width: min(calc(100% - 32px), 1152px);
  }

  .entry-dashboard__navbar :deep(.sprint-navbar-placeholder--floating) {
    width: min(calc(100% - 32px), 1152px);
  }

  .entry-dashboard__navbar :deep(.sprint-navbar--entry-layout .sprint-search-wrapper) {
    width: min(360px, calc(100% - 792px));
  }

  .entry-dashboard__navbar :deep(.sprint-navbar--entry-layout.sprint-navbar--search-enabled .sprint-nav-actions) {
    left: calc(100% - 516px);
    right: auto;
  }
}

@media (max-width: 900px) {
  .entry-dashboard__main { padding-top: 20px; padding-bottom: 96px; }
  .entry-dashboard__grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .metric-card, .tasks-card, .module-card, .favorite-card { grid-column: 1; }
  .tasks-card { grid-row: 2; }
  .module-card { grid-row: 3; }
  .favorite-card { grid-row: 4; }
  .metric-card__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .metric--gold { grid-column: 1 / -1; min-height: 132px; }
  .metric--osl .metric__value-group strong, .metric--omset .metric__value-group strong { font-size: 26px; }
  .module-card__grid { grid-template-columns: repeat(3, minmax(0, 104px)); justify-content: start; }
  .entry-dashboard__footer { min-height: 48px; font-size: 12px; }
}

@media (max-width: 420px) {
  .metric-card, .tasks-card, .module-card, .favorite-card { padding-right: 12px; padding-left: 12px; }
  .metric-card__grid { gap: 8px; }
  .metric { padding-right: 10px; padding-left: 10px; }
  .metric--gold { padding: 10px; }
  .gold-prices { justify-content: space-between; gap: 8px; }
  .gold-price strong { font-size: 16px; }
  .gold-price small { font-size: 12px; }
  .module-card__grid { grid-template-columns: repeat(2, minmax(0, 104px)); gap: 8px; }
  .module-tile { font-size: 12px; }
}
</style>
