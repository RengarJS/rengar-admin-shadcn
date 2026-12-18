<template>
  <div class="relative min-w-0 flex-1 overflow-hidden bg-background h-screen">
    <header
      class="shrink-0 bg-card text-card-foreground border-b"
      :class="{ 'inverted-surface': userConfig.invertedHeader }"
      :style="{
        height: numberToPx(userConfig.headerHeight),
      }"
    >
      <AppHeader :show-logo="true" :show-aside-control="showAsideControl">
        <SysMenu
          v-if="isPc"
          :inverted="userConfig.invertedHeader"
          mode="horizontal"
          :data="menuStore.menuRoutes"
          children-field="list"
          v-model:active="menuStore.topActiveName"
        />
      </AppHeader>
    </header>

    <div
      class="absolute inset-x-0 flex min-w-0 overflow-hidden bg-background"
      :style="{
        top: numberToPx(userConfig.headerHeight),
        bottom: 0,
      }"
    >
      <aside
        class="app-layout-sidebar min-w-0 shrink-0 overflow-y-auto bg-sidebar text-sidebar-foreground border-r"
        v-if="showAppAside"
        :class="{ 'inverted-surface': userConfig.invertedAside }"
        :style="{
          width: numberToPx(systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : userConfig.asideWidth),
        }"
      >
        <SysMenu
          :inverted="userConfig.invertedAside"
          v-model:active="menuStore.activeMenu"
          :data="menuStore.subMenuRoutes"
          :collapsed="systemConfig.asideCollapse"
        />
      </aside>

      <div class="relative min-w-0 flex-1 overflow-hidden bg-background">
        <header
          class="shrink-0 bg-card text-card-foreground border-b"
          v-if="userConfig.showTabs"
          :style="{
            height: numberToPx(userConfig.tabHeight),
          }"
        >
          <AppTabs />
        </header>

        <main
          class="absolute inset-x-0 overflow-auto bg-muted/35"
          :style="layoutContentStyle"
          :ref="(el) => el && appStore.setLayoutContentRef(el as HTMLElement)"
        >
          <AppRouterView v-if="showRouterView" />
        </main>

        <footer
          class="absolute inset-x-0 bottom-0 shrink-0 bg-card text-card-foreground border-t"
          v-if="userConfig.showFooter"
          :style="{
            height: numberToPx(userConfig.footerHeight),
          }"
        >
          <AppFooter />
        </footer>
      </div>
    </div>

    <AppConfigDrawer v-model:show="showConfigDrawer" />
    <AppMobieDrawer v-model:show="showMenuDrawer" />
    <AppSearchModal v-model:show="showSearchModal" />
  </div>
</template>

<script setup lang="ts">
import { useAppStore, useMenuStore } from '@/stores'
import { numberToPx } from '@/utils/tools'
import AppFooter from '@/layouts/components/AppFooter.vue'
import AppTabs from '@/layouts/components/AppTabs.vue'
import AppHeader from '@/layouts/components/AppHeader.vue'
import AppRouterView from '@/layouts/components/AppRouterView.vue'
import AppConfigDrawer from '@/layouts/components/AppConfigDrawer.vue'
import AppMobieDrawer from '@/layouts/components/AppMobieDrawer.vue'
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const layoutContentStyle = computed(() => {
  const style = {
    top: userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px',
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

const menuStore = useMenuStore()

const showAppAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length === 0) return false
  return true
})
</script>

<style scoped></style>
