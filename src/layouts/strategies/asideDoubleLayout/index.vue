<template>
  <div class="relative min-w-0 flex-1 overflow-hidden bg-background flex h-screen">
    <aside
      class="app-layout-sidebar min-w-0 shrink-0 overflow-y-auto bg-sidebar text-sidebar-foreground border-r"
      v-if="isPc"
      :class="{ 'inverted-surface': userConfig.invertedAside }"
      :style="{
        width: numberToPx(
          systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : systemConfig.doubleFirstAideWidth,
        ),
        zIndex: 2,
      }"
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
    </aside>

    <Transition name="fixed-submenu">
      <aside
        class="app-layout-sidebar min-w-0 shrink-0 overflow-y-auto bg-sidebar text-sidebar-foreground border-r"
        v-if="isPc && userConfig.fixedSubMenu && showSecondAside"
        :class="{ 'inverted-surface': userConfig.invertedAside }"
        :style="{
          width: numberToPx(systemConfig.asideCollapse ? systemConfig.asideCollapseWidth : userConfig.asideWidth),
          zIndex: 2,
        }"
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
      </aside>
    </Transition>
    <div class="relative min-w-0 flex-1 overflow-hidden bg-background">
      <header
        class="shrink-0 bg-card text-card-foreground border-b"
        :class="{ 'inverted-surface': userConfig.invertedHeader }"
        :style="{
          height: numberToPx(userConfig.headerHeight),
        }"
      >
        <AppHeader :show-logo="!isPc" :show-aside-control="showAsideControl">
          <AppBreadcrumb v-if="showAppBreadcrumb" />
        </AppHeader>
      </header>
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

      <Transition name="floating-submenu">
        <div
          v-if="isPc && showSubMenu && !userConfig.fixedSubMenu && showSecondAside"
          ref="target"
          class="absolute inset-y-0 left-0 z-20 h-full overflow-hidden border-r bg-sidebar shadow-lg"
          :style="{
            left: 0,
            top: 0,
            width: numberToPx(userConfig.asideWidth),
          }"
        >
          <header
            class="shrink-0 bg-card text-card-foreground"
            :class="{ 'inverted-surface': userConfig.invertedAside }"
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
          </header>
          <aside
            class="app-layout-sidebar min-w-0 shrink-0 overflow-y-auto bg-sidebar text-sidebar-foreground absolute inset-x-0 w-full"
            :style="{
              top: numberToPx(userConfig.headerHeight),
              bottom: 0,
            }"
            :class="{ 'inverted-surface': userConfig.invertedAside }"
          >
            <SysSubMenu
              :data="menuStore.subMenuRoutes"
              v-model:active="menuStore.activeMenu"
              @change="handleSubmenuChange"
            />
          </aside>
        </div>
      </Transition>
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

const layoutContentStyle = computed(() => {
  const style = {
    top: `calc(${numberToPx(userConfig.value.headerHeight)} + ${userConfig.value.showTabs ? numberToPx(userConfig.value.tabHeight) : '0px'})`,
    bottom: userConfig.value.showFooter ? numberToPx(userConfig.value.footerHeight) : '0px',
    padding: numberToPx(userConfig.value.gap),
  }
  return style
})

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
const target = useTemplateRef<HTMLElement>('target')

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
  .fixed-submenu-enter-active,
  .fixed-submenu-leave-active {
    overflow: hidden;
    transition:
      width 0.25s ease,
      max-width 0.25s ease;
  }

  .fixed-submenu-enter-from,
  .fixed-submenu-leave-to {
    width: 0 !important;
    max-width: 0 !important;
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
