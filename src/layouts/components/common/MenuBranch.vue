<template>
  <template v-if="children.length && !groupsOnly">
    <Popover v-if="horizontal || collapsed" v-model:open="popoverOpen">
      <PopoverTrigger as-child>
        <Button type="button" variant="ghost" :class="buttonClass" :title="item.meta.title">
          <span :class="['menu-icon', collapsed && 'menu-icon-collapsed menu-icon-enter']"><MenuIcon :options="item.meta" class="size-4" /></span>
          <span v-if="!collapsed" class="menu-label truncate">{{ item.meta.title }}</span
          ><ChevronDown v-if="horizontal" class="size-3 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent :side="horizontal ? 'bottom' : 'right'" align="start" class="w-56 p-1">
        <MenuBranch
          v-for="child in children"
          :key="child.path"
          :item="child"
          :active="active"
          @select="selectFromPopover"
        />
      </PopoverContent>
    </Popover>
    <Collapsible v-else v-model:open="open">
      <CollapsibleTrigger as-child>
        <Button type="button" variant="ghost" :class="buttonClass">
          <span class="menu-icon"><MenuIcon :options="item.meta" class="size-4" /></span>
          <span class="menu-label flex-1 truncate text-left">{{ item.meta.title }}</span
          ><ChevronDown :class="['size-4 transition-transform', open && 'rotate-180']" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent class="ml-4 mt-1 flex flex-col gap-1 border-l pl-2">
        <MenuBranch
          v-for="child in children"
          :key="child.path"
          :item="child"
          :active="active"
          @select="emit('select', $event)"
        />
      </CollapsibleContent>
    </Collapsible>
  </template>
  <Button
    v-else
    type="button"
    variant="ghost"
    :class="buttonClass"
    :title="item.meta.title"
    @click="emit('select', item)"
  >
    <span :class="['menu-icon', collapsed && 'menu-icon-collapsed']"><MenuIcon :options="item.meta" class="size-4" /></span><span v-if="!collapsed" class="menu-label truncate">{{
      item.meta.title
    }}</span>
  </Button>
</template>

<script setup lang="ts">
import type { MenuRoute } from '@/router/utils'
import MenuIcon from '@/components/MenuIcon/index.vue'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ChevronDown } from '@lucide/vue'
const props = defineProps<{
  item: MenuRoute
  active?: string
  horizontal?: boolean
  collapsed?: boolean
  groupsOnly?: boolean
}>()
const emit = defineEmits<{ select: [item: MenuRoute] }>()
const children = computed(() => props.item.children ?? [])
function contains(item: MenuRoute): boolean {
  return item.path === props.active || Boolean(item.children?.some(contains))
}
const selected = computed(() => contains(props.item))
const open = ref(selected.value)
const popoverOpen = ref(false)
function selectFromPopover(item: MenuRoute) {
  popoverOpen.value = false
  emit('select', item)
}
watch(selected, (value) => {
  if (value) open.value = true
})
const buttonClass = computed(() => [
  'cursor-pointer gap-3 text-current transition-colors hover:bg-primary/5 hover:text-primary active:bg-primary/10 dark:hover:bg-primary/10',
  props.horizontal ? 'shrink-0' : 'h-11 w-full justify-start rounded-lg px-3',
  props.collapsed && 'justify-center px-2',
  selected.value && 'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary dark:bg-primary/20 dark:hover:bg-primary/20 font-medium',
])
</script>

<style scoped>
.menu-icon {
  display: inline-flex;
  flex: none;
  transform: scale(1);
}

.menu-icon-collapsed {
  transform: scale(1.25);
}

@media (prefers-reduced-motion: no-preference) {
  .menu-icon {
    transition: transform 0.2s ease;
  }

  .menu-icon-collapsed {
    transition-delay: 0.2s;
  }

  .menu-icon-enter {
    animation: menu-icon-in 0.2s ease 0.2s both;
  }

  .menu-label {
    animation: menu-label-in 0.2s ease both;
  }

  @keyframes menu-icon-in {
    from { transform: scale(1); }
    to { transform: scale(1.25); }
  }

  @keyframes menu-label-in {
    from { opacity: 0; transform: translateX(-6px); }
    to { opacity: 1; transform: translateX(0); }
  }
}
</style>
