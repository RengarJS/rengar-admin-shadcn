<template>
  <AppDialog v-model:show="show" title="搜索" content-class="sm:max-w-xl">
    <div @keydown="handleKeyDown">
      <AppInput v-model="searchContent" clearable size="lg" placeholder="搜索菜单页面" />
      <div
        v-if="!searchContent && searchHistoryMenus.length"
        class="mt-4 flex items-center justify-between text-sm text-muted-foreground"
      >
        <span>历史记录</span
        ><AppButton variant="ghost" size="sm" @click="menuStore.clearSearchHistoryMenus">清空</AppButton>
      </div>
      <div class="mt-3 max-h-[50dvh] space-y-1 overflow-y-auto">
        <div
          v-for="(route, index) in results"
          :key="route.path"
          class="flex items-center gap-3 rounded-md border p-2.5 hover:bg-accent"
          :class="{ 'bg-primary/10 text-primary hover:bg-primary/10 dark:bg-primary/20 dark:hover:bg-primary/20': activeIndex === index }"
        >
          <button
            type="button"
            class="flex min-w-0 flex-1 items-center gap-3 outline-none text-left"
            @click="handleClick(route)"
          >
            <MenuIcon :options="route.meta" class="size-4" /><span class="truncate">{{ route.meta.title }}</span>
          </button>
          <Button
            v-if="!searchContent"
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label="删除历史记录"
            @click="remove(route)"
            ><X
          /></Button>
          <CornerDownLeft v-else class="size-4 text-muted-foreground" />
        </div>
        <p v-if="!results.length" class="p-5 text-center text-muted-foreground">暂无数据</p>
      </div>
    </div>
    <template #footer>
      <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <kbd class="rounded border px-1.5 py-1">Enter</kbd>选择 <kbd class="rounded border px-1.5 py-1">↑ ↓</kbd>切换
        <kbd class="rounded border px-1.5 py-1">Del</kbd>删除 <kbd class="rounded border px-1.5 py-1">Esc</kbd>关闭
      </div>
    </template>
  </AppDialog>
</template>
<script setup lang="ts">
import { useMenuStore } from '@/stores'
import { getMenuLeaves } from '@/stores/modules/menu'
import type { MenuRoute } from '@/router/utils'
import { Button } from '@/components/ui/button'
import { X, CornerDownLeft } from '@lucide/vue'
const show = defineModel<boolean>('show', { required: true })
const menuStore = useMenuStore()
const { menuRoutes, searchHistoryMenus } = storeToRefs(menuStore)
const router = useRouter()
const searchContent = ref('')
const activeIndex = ref(-1)
const results = computed(() => {
  const query = searchContent.value.trim().toLowerCase()
  return query
    ? getMenuLeaves(menuRoutes.value).filter((item) => item.meta.title.toLowerCase().includes(query))
    : searchHistoryMenus.value
})
function handleClick(route: MenuRoute) {
  if (route.meta.href) window.open(route.meta.href, '_blank', 'noopener,noreferrer')
  else router.push(route.path)
  show.value = false
  menuStore.addSearchHistoryMenu(route)
}
function remove(route: MenuRoute) {
  menuStore.removeSearchHistoryMenu(route)
  activeIndex.value = Math.min(activeIndex.value, results.value.length - 1)
}
function handleKeyDown(event: KeyboardEvent) {
  if (event.isComposing || !results.value.length) return
  const length = results.value.length
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const offset = event.key === 'ArrowDown' ? 1 : -1
    activeIndex.value = (activeIndex.value + offset + length) % length
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const selected = results.value[Math.max(0, activeIndex.value)]
    if (selected) handleClick(selected)
  } else if (event.key === 'Delete' && !searchContent.value && activeIndex.value >= 0) {
    event.preventDefault()
    const selected = results.value[activeIndex.value]
    if (selected) remove(selected)
  }
}
watch([searchContent, show], () => {
  if (!show.value) searchContent.value = ''
  activeIndex.value = show.value && results.value.length ? 0 : -1
})
</script>
