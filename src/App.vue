<template>
  <RouterView />
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores'

defineOptions({
  name: 'App',
})

const appStore = useAppStore()
appStore.compareLayoutConfig()

// 开发环境不引入自动更新
let stopUpdateChecker: (() => void) | undefined
let disposed = false
if (!import.meta.env.DEV) {
  onMounted(async () => {
    const module = await import('@/hooks/update')
    if (!disposed) stopUpdateChecker = module.useUpdateChecker()
  })
  onUnmounted(() => {
    disposed = true
    stopUpdateChecker?.()
  })
}
</script>

<style scoped></style>
