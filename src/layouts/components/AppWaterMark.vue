<template>
  <div
    v-if="appStore.userConfig.showWaterMark"
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-30 opacity-10"
    :style="{ backgroundImage: image }"
  />
</template>
<script setup lang="ts">
import { useAppStore } from '@/stores'
const appStore = useAppStore()
const image = computed(() => {
  const title = String(import.meta.env.VITE_APP_TITLE).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!,
  )
  const color = appStore.theme === 'dark' ? '#ffffff' : '#000000'
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><g fill="' +
    color +
    '" font-size="16"><text x="15" y="60" transform="rotate(-15 15 60)">' +
    title +
    '</text><text x="175" y="160" transform="rotate(-15 175 160)">' +
    title +
    '</text></g></svg>'
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'
})
</script>
