<template>
  <Sheet v-model:open="show">
    <SheetContent side="left" class="w-4/5"
      ><SheetHeader
        ><SheetTitle>系统菜单</SheetTitle><SheetDescription class="sr-only">页面导航</SheetDescription></SheetHeader
      >
      <div class="min-h-0 flex-1 overflow-y-auto">
        <SysMenu v-model:active="menuStore.activeMenu" :data="menuStore.menuRoutes" @change="handleMenuChange" /></div
    ></SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import SysMenu from './common/SysMenu.vue'
import { useMenuStore, useAppStore } from '@/stores'
const show = defineModel<boolean>('show', {
  required: true,
})

const menuStore = useMenuStore()
const appStore = useAppStore()

function handleMenuChange() {
  appStore.toggleMenuDrawer(false)
}
</script>

<style scoped></style>
