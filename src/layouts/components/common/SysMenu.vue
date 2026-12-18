<template>
  <nav
    :class="
      mode === 'horizontal' ? 'flex items-center gap-1 overflow-x-auto hidden-scrollbar' : 'flex flex-col gap-1.5 px-2 py-3'
    "
  >
    <MenuBranch
      v-for="item in data"
      :key="item.path"
      :item="item"
      :active="active"
      :collapsed="collapsed"
      :horizontal="mode === 'horizontal'"
      :groups-only="childrenField === 'list'"
      @select="select"
    />
  </nav>
</template>

<script setup lang="ts">
import type { MenuRoute } from '@/router/utils'
import MenuBranch from './MenuBranch.vue'
const active = defineModel<string>('active')
const props = withDefaults(
  defineProps<{
    data: MenuRoute[]
    mode?: 'horizontal' | 'vertical'
    collapsed?: boolean
    childrenField?: string
    inverted?: boolean
  }>(),
  { mode: 'vertical', childrenField: 'children' },
)
const emit = defineEmits<{ change: [value: string] }>()
const router = useRouter()
function select(item: MenuRoute) {
  active.value = item.path
  if (!(props.childrenField === 'list' && item.children?.length)) {
    if (item.meta.href) window.open(item.meta.href, '_blank', 'noopener,noreferrer')
    else router.push(item.path)
  }
  emit('change', item.path)
}
</script>
