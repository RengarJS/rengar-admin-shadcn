<template>
  <Transition name="layout" mode="out-in">
    <component :is="layoutComponent" />
  </Transition>
</template>

<script setup lang="ts">
import { getLayout } from './strategies'
import { useAppStore } from '@/stores'

const appStore = useAppStore()
const layoutComponent = computed(() => getLayout(appStore.userConfig.layoutMode))
</script>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .layout-enter-active,
  .layout-leave-active {
    transition: transform var(--r-layout-transition-duration, 300ms);
  }

  .layout-enter-from :deep(.r-layout-sider),
  .layout-leave-to :deep(.r-layout-sider) {
    width: 0 !important;
  }
}
</style>
