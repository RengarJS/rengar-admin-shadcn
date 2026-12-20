<template>
  <RLayout embedded class="h-screen">
    <RLayoutHeader
      :class="{ 'inverted-surface': userConfig.invertedHeader }"
      :inverted="userConfig.invertedHeader"
      bordered
      :style="{
        height: numberToPx(userConfig.headerHeight),
      }"
    >
      <AppHeader :show-logo="true" :show-aside-control="false">
        <SysMenu
          v-if="isPc"
          :inverted="userConfig.invertedHeader"
          mode="horizontal"
          :data="menuStore.menuRoutes"
          v-model:active="menuStore.activeMenu"
        >
        </SysMenu>
      </AppHeader>
    </RLayoutHeader>
    <RLayoutHeader
      v-if="userConfig.showTabs"
      bordered
      :style="{
        height: numberToPx(userConfig.tabHeight),
      }"
    >
      <AppTabs />
    </RLayoutHeader>

    <RLayoutContent
      :content-style="{
        height: '100%',
      }"
      :style="{ padding: numberToPx(userConfig.gap) }"
      :ref="(el) => el && appStore.setLayoutContentRef((el as ComponentPublicInstance).$el as HTMLElement)"
    >
      <AppRouterView v-if="showRouterView" />
    </RLayoutContent>
    <RLayoutFooter
      v-if="userConfig.showFooter"
      bordered
      :style="{
        height: numberToPx(userConfig.footerHeight),
      }"
    >
      <AppFooter />
    </RLayoutFooter>

    <AppConfigDrawer v-model:show="showConfigDrawer" />
    <AppMobileDrawer v-model:show="showMenuDrawer" />
    <AppSearchModal v-model:show="showSearchModal" />
  </RLayout>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { RLayout, RLayoutHeader, RLayoutContent, RLayoutFooter } from '@rengar-admin/layout'
import { useAppStore, useMenuStore } from '@/stores'
import { numberToPx } from '@/utils/tools'
import AppFooter from '@/layouts/components/AppFooter.vue'
import AppTabs from '@/layouts/components/AppTabs.vue'
import AppHeader from '@/layouts/components/AppHeader.vue'
import AppRouterView from '@/layouts/components/AppRouterView.vue'
import AppConfigDrawer from '@/layouts/components/AppConfigDrawer.vue'
import AppMobileDrawer from '@/layouts/components/AppMobieDrawer.vue'
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'

const appStore = useAppStore()

const { userConfig, showConfigDrawer, showMenuDrawer, showRouterView, isPc, showSearchModal } = storeToRefs(appStore)

const menuStore = useMenuStore()
</script>

<style scoped></style>
