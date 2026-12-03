<script setup lang="ts">
import { useRouter } from 'vue-router'
import { GButton } from '@/components'
import background from '@/assets/figma/role-selector/background.svg'
import headerPattern from '@/assets/figma/role-selector/header-pattern.svg'
import sprintMark from '@/assets/figma/role-selector/sprint-mark.svg'
import sprintWordmark from '@/assets/figma/role-selector/sprint-wordmark.svg'
import { roleSelectionOptions } from './roleSelection'

const router = useRouter()
function selectRole(role: string) {
  void router.push({ name: 'admin-login', query: { role } })
}
</script>

<template>
  <div class="role-selection">
    <div class="role-selection__background" aria-hidden="true"><img :src="background" alt=""></div>
    <header class="role-selection__header">
      <div class="role-selection__header-pattern" aria-hidden="true"><img :src="headerPattern" alt=""></div>
      <div class="role-selection__logo" aria-label="SPRINT">
        <img :src="sprintMark" alt=""><img :src="sprintWordmark" alt="">
      </div>
    </header>
    <main class="role-selection__main" aria-label="Pilih role pengguna">
      <div class="role-selection__roles">
        <GButton v-for="item in roleSelectionOptions" :key="item.role" :label="item.label" type="secondary" size="lg" class="role-selection__button" @click="selectRole(item.role)" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.role-selection { position:relative; display:flex; min-height:100vh; min-height:100dvh; flex-direction:column; overflow:hidden; background:var(--g-kit-white, #fff); }
.role-selection__background { position:absolute; inset:0; overflow:hidden; pointer-events:none; opacity:.15; }
.role-selection__background img { position:absolute; left:calc(50% - 997px); top:calc(50% - 865px); width:2195.18px; height:1729.94px; max-width:none; }
.role-selection__header { position:relative; z-index:1; display:flex; height:102px; flex:none; align-items:center; justify-content:center; overflow:hidden; background:radial-gradient(ellipse at center, #003d35 0%, #002e28 100%); }
.role-selection__header-pattern { position:absolute; inset:0; overflow:hidden; opacity:.5; pointer-events:none; }
.role-selection__header-pattern img { position:absolute; left:calc(50% - 249.26px); top:calc(50% - 216.34px); width:548.833px; height:432.551px; max-width:none; }
.role-selection__logo { position:relative; display:flex; width:153px; height:60px; align-items:center; gap:7.516px; padding:8.01px; box-sizing:border-box; }
.role-selection__logo img { display:block; flex:none; max-width:none; }
.role-selection__main { position:relative; z-index:1; display:flex; flex:1; align-items:center; justify-content:center; padding:24px; }
.role-selection__roles { display:grid; grid-template-columns:repeat(3, 290px); gap:24px; }
.role-selection__button { width:290px; height:280px; padding:12px 16px; border:1px solid var(--g-kit-lime-50, #00ab4e); border-radius:12px; background:var(--g-kit-white, #fff); color:var(--g-kit-lime-50, #00ab4e); font-size:20px; font-weight:var(--g-kit-font-weight-bold, 800); line-height:30px; white-space:normal; }
.role-selection__button:focus-visible { outline:2px solid var(--g-kit-broccoli-50, #004d43); outline-offset:3px; }
@media (max-width:980px) { .role-selection__roles { width:min(100%, 604px); grid-template-columns:repeat(2, minmax(0, 1fr)); } .role-selection__button { width:100%; } }
@media (max-width:600px) { .role-selection__main { padding:24px 16px; } .role-selection__roles { width:min(100%, 360px); grid-template-columns:1fr; gap:12px; } .role-selection__button { height:120px; } }
</style>
