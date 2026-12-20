<template>
  <RLayout embedded has-sider class="h-screen">
    <RLayoutSider
      v-if="isPc"
      :class="{ 'inverted-surface': userConfig.invertedAside }"
      :inverted="userConfig.invertedAside"
      :width="systemConfig.doubleFirstAideWidth"
      bordered
      :style="{
        zIndex: 2,
      }"
      :collapsed="systemConfig.asideCollapse"
      :collapsed-width="systemConfig.asideCollapseWidth"
      content-style="min-width: 0"
    >
      <div class="h-full w-full flex flex-col">
        <div
          :style="{
            height: numberToPx(userConfig.headerHeight),
          }"
        >
          <SysLogo :show-title="false" />
        </div>

        <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
          <SysMenu
            :inverted="userConfig.invertedAside"
            v-model:active="menuStore.topActiveName"
            :data="menuStore.menuRoutes"
            @change="handleFirstLevenChange"
          />
        </div>
      </div>
    </RLayoutSider>

    <Transition name="fixed-submenu">
      <RLayoutSider
        v-if="isPc && userConfig.fixedSubMenu && showSecondAside"
        :class="{ 'inverted-surface': userConfig.invertedAside }"
        :inverted="userConfig.invertedAside"
        :width="userConfig.asideWidth"
        bordered
        :style="{
          zIndex: 2,
        }"
        :collapsed="systemConfig.asideCollapse"
        :collapsed-width="systemConfig.asideCollapseWidth"
        content-style="min-width: 0"
      >
        <div class="h-full w-full flex flex-col">
          <div
            :style="{
              height: numberToPx(userConfig.headerHeight),
            }"
          >
            <div class="h-full flex items-center justify-between px-4">
              <SysLogo v-if="!systemConfig.asideCollapse" :show-logo="false" />
              <div class="px-2">
                <AppTooltip placement="bottom">
                  <template #trigger>
                    <div class="flex-center p-1">
                      <SvgIcon
                        icon="pixel:thumbtack-solid"
                        class="cursor-pointer text-xl text-primary"
                        @click="toggleFixedSubMenu(false)"
                      />
                    </div>
                  </template>
                  <span>取消固定</span>
                </AppTooltip>
              </div>
            </div>
          </div>

          <div class="hidden-scrollbar min-h-0 flex-1 overflow-y-auto">
            <SysSubMenu
              :data="menuStore.subMenuRoutes"
              v-model:active="menuStore.activeMenu"
              :collapsed="appStore.systemConfig.asideCollapse"
            />
          </div>
        </div>
      </RLayoutSider>
    </Transition>
    <RLayout>
      <RLayoutHeader
        :class="{ 'inverted-surface': userConfig.invertedHeader }"
        :inverted="userConfig.invertedHeader"
        bordered
        :style="{
          height: numberToPx(userConfig.headerHeight),
        }"
      >
        <AppHeader :show-logo="!isPc" :show-aside-control="showAsideControl">
          <AppBreadcrumb v-if="showAppBreadcrumb" />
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

      <Transition name="floating-submenu">
        <RLayout
          v-if="isPc && showSubMenu && !userConfig.fixedSubMenu && showSecondAside"
          ref="target"
          position="absolute"
          class="shadow-lg"
          :style="{
            right: 'auto',
            zIndex: 20,
            width: numberToPx(userConfig.asideWidth),
          }"
        >
          <RLayoutHeader
            :class="{ 'inverted-surface': userConfig.invertedAside }"
            :inverted="userConfig.invertedAside"
            :style="{
              height: numberToPx(userConfig.headerHeight),
            }"
          >
            <div class="h-full flex items-center justify-between px-4">
              <SysLogo :show-logo="false" />
              <div class="px-2">
                <AppTooltip placement="bottom">
                  <template #trigger>
                    <div class="flex-center p-1">
                      <SvgIcon
                        icon="pixel:thumbtack"
                        class="cursor-pointer text-xl text-primary"
                        @click="toggleFixedSubMenu(true)"
                      />
                    </div>
                  </template>
                  <span>固定</span>
                </AppTooltip>
              </div>
            </div>
          </RLayoutHeader>
          <RLayoutSider
            :class="{ 'inverted-surface': userConfig.invertedAside }"
            :inverted="userConfig.invertedAside"
            width="100%"
            :style="{ flex: '1 1 0%' }"
          >
            <SysSubMenu
              :data="menuStore.subMenuRoutes"
              v-model:active="menuStore.activeMenu"
              @change="handleSubmenuChange"
            />
          </RLayoutSider>
        </RLayout>
      </Transition>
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
import AppBreadcrumb from '@/layouts/components/AppBreadcrumb.vue'
import SysLogo from '@/layouts/components/common/SysLogo.vue'
import SysMenu from './components/SysMenu.vue'
import AppSearchModal from '@/layouts/components/AppSearchModal.vue'
import SysSubMenu from './components/SysSubMenu.vue'

import { onClickOutside } from '@vueuse/core'

const menuStore = useMenuStore()

const appStore = useAppStore()
const { userConfig, systemConfig, showConfigDrawer, isMobile, showMenuDrawer, showRouterView, isPc, showSearchModal } =
  storeToRefs(appStore)

const showAppBreadcrumb = computed(() => {
  if (!userConfig.value.showBreadcrumb) return false
  if (isMobile.value) return false
  return true
})

const showAsideControl = computed(() => {
  if (!isPc.value) return false
  return true
})

const showSubMenu = ref(false)
const target = useTemplateRef<ComponentPublicInstance>('target')

onClickOutside(target, () => {
  showSubMenu.value = false
})

const showSecondAside = computed(() => {
  if (!isPc.value) return false
  if (menuStore.subMenuRoutes.length > 0) return true
  return false
})

function handleSubmenuChange() {
  showSubMenu.value = false
}

function toggleFixedSubMenu(fixed: boolean) {
  appStore.userConfig.fixedSubMenu = fixed
}

function handleFirstLevenChange(show: boolean) {
  showSubMenu.value = show
}
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .fixed-submenu-enter-from,
  .fixed-submenu-leave-to {
    width: 0 !important;
  }

  .floating-submenu-enter-active,
  .floating-submenu-leave-active {
    transition: transform 0.25s ease;
  }

  .floating-submenu-enter-from,
  .floating-submenu-leave-to {
    transform: translateX(-100%);
  }
}
</style>
