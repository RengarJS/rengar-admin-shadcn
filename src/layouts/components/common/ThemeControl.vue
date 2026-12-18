<template>
  <AppTooltip v-if="appStore.isPc" placement="bottom">
    <template #trigger>
      <div class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.toggleTheme">
        <SvgIcon icon="material-symbols:light-mode-outline" v-if="appStore.themeMode === 'light'" />
        <SvgIcon icon="material-symbols:dark-mode-outline" v-else-if="appStore.themeMode === 'dark'" />
        <SvgIcon icon="material-symbols:hdr-auto-outline" v-else />
      </div>
    </template>
    <span v-if="appStore.themeMode === 'light'">浅色</span>
    <span v-else-if="appStore.themeMode === 'dark'">深色</span>
    <span v-else>跟随系统</span>
  </AppTooltip>

  <div v-else class="flex-center cursor-pointer rounded-sm p-1 hover:text-primary" @click="appStore.toggleTheme">
    <SvgIcon icon="material-symbols:light-mode-outline" v-if="appStore.themeMode === 'light'" />
    <SvgIcon icon="material-symbols:dark-mode-outline" v-else-if="appStore.themeMode === 'dark'" />
    <SvgIcon icon="material-symbols:hdr-auto-outline" v-else />
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'
const appStore = useAppStore()
</script>

<style scoped></style>
