<template>
  <RLayout class="h-screen">
    <RLayoutHeader
      bordered
      :class="{ 'inverted-surface': userConfig.invertedHeader }"
      :inverted="userConfig.invertedHeader"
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
    </RLayoutHeader>

    <RLayout has-sider>
      <RLayoutSider
        v-if="showAppAside"
        bordered
        :class="{ 'inverted-surface': userConfig.invertedAside }"
        :inverted="userConfig.invertedAside"
        :width="userConfig.asideWidth"
        :collapsed="systemConfig.asideCollapse"
        :collapsed-width="systemConfig.asideCollapseWidth"
      >
        <SysMenu
          :inverted="userConfig.invertedAside"
          v-model:active="menuStore.activeMenu"
          :data="menuStore.subMenuRoutes"
          :collapsed="systemConfig.asideCollapse"
        />
      </RLayoutSider>

      <RLayout>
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
      </RLayout>
    </RLayout>

    <AppConfigDrawer v-model:show="showConfigDrawer" />
    <AppMobieDrawer v-model:show="showMenuDrawer" />
    <AppSearchModal v-model:show="showSearchModal" />
  </RLayout>
</template>

<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { RLayout, RLayoutSider, RLayoutHeader, RLayoutContent, RLayoutFooter } from '@rengar-admin/layout'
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
