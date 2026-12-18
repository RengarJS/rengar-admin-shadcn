<template>
  <TreeRoot
    v-slot="{ flattenItems }"
    v-model:expanded="expanded"
    :items="data"
    :get-key="(node) => String(node.id)"
    :get-children="(node) => (node.children?.length ? node.children : undefined)"
    multiple
    :model-value="selectedNodes"
    class="space-y-1 text-sm"
  >
    <TreeItem
      v-for="item in flattenItems"
      :key="item._id"
      v-slot="{ isExpanded, handleToggle }"
      v-bind="item.bind"
      :class="[
        'flex cursor-pointer items-center gap-2 rounded-md py-2 pr-2 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
        selectedKeys.includes(item.value.id) && 'bg-primary/10 text-primary hover:bg-primary/10 dark:bg-primary/20 dark:hover:bg-primary/20',
      ]"
      :style="{ paddingLeft: (item.level - 1) * 16 + 8 + 'px' }"
      @select.prevent="select(item.value)"
      @toggle="
        (event) => {
          if (event.detail.originalEvent.type === 'click') event.preventDefault()
        }
      "
    >
      <button
        v-if="item.hasChildren"
        type="button"
        class="shrink-0"
        :aria-label="isExpanded ? '折叠' : '展开'"
        @click.stop="handleToggle"
      >
        <ChevronDown v-if="isExpanded" class="size-4" /><ChevronRight v-else class="size-4" />
      </button>
      <span v-else class="w-4 shrink-0" />
      <Checkbox
        v-if="checkable"
        :model-value="checkState(item.value)"
        class="shrink-0"
        @click.stop
        @update:model-value="toggleChecked(item.value)"
      >
        <Minus v-if="checkState(item.value) === 'indeterminate'" class="size-3.5" />
        <Check v-else class="size-3.5" />
      </Checkbox>
      <span
        class="min-w-0 flex-1 truncate"
        :class="{
          'text-primary font-semibold': pattern && item.value.name.toLowerCase().includes(pattern.toLowerCase()),
        }"
        :title="item.value.name"
        >{{ item.value.name }}</span
      >
      <TreeSuffix
        v-if="renderSuffix"
        :render="renderSuffix"
        :option="item.value"
        :selected="selectedKeys.includes(item.value.id)"
        :checked="checkState(item.value) === true"
      />
    </TreeItem>
    <p v-if="!data.length" class="p-3 text-center text-muted-foreground">暂无数据</p>
  </TreeRoot>
</template>

<script setup lang="ts">
import { TreeRoot, TreeItem } from 'reka-ui'
import { Check, ChevronDown, ChevronRight, Minus } from '@lucide/vue'
import { Checkbox } from '@/components/ui/checkbox'
import type { VNodeChild } from 'vue'
import { leafIds, type TreeOption } from './types'
const props = withDefaults(
  defineProps<{
    data: TreeOption[]
    pattern?: string
    checkable?: boolean
    renderSuffix?: (info: { option: TreeOption; checked: boolean; selected: boolean }) => VNodeChild
  }>(),
  { pattern: '' },
)
const selectedKeys = defineModel<number[]>('selectedKeys', { default: () => [] })
const checkedKeys = defineModel<number[]>('checkedKeys', { default: () => [] })
const emit = defineEmits<{ select: [keys: number[], options: TreeOption[]] }>()
const expanded = ref<string[]>([])
const flat = computed(() => {
  const result: TreeOption[] = []
  function visit(nodes: TreeOption[]) {
    for (const node of nodes) {
      result.push(node)
      if (node.children) visit(node.children)
    }
  }
  visit(props.data)
  return result
})
const checked = computed(() => new Set(checkedKeys.value))
function checkState(node: TreeOption): boolean | 'indeterminate' {
  const ids = leafIds(node)
  if (ids.every((id) => checked.value.has(id))) return true
  return ids.some((id) => checked.value.has(id)) ? 'indeterminate' : false
}
const selectedNodes = computed(() =>
  flat.value.filter((node) => (props.checkable ? checkState(node) === true : selectedKeys.value.includes(node.id))),
)
function toggleChecked(node: TreeOption) {
  const next = new Set(checkedKeys.value)
  const add = checkState(node) !== true
  for (const id of leafIds(node)) {
    if (add) next.add(id)
    else next.delete(id)
  }
  checkedKeys.value = [...next]
}
function select(node: TreeOption) {
  if (props.checkable) toggleChecked(node)
  else {
    selectedKeys.value = [node.id]
    emit('select', [node.id], [node])
  }
}
watch(
  () => props.pattern,
  (pattern) => {
    if (pattern) expanded.value = flat.value.filter((node) => node.children?.length).map((node) => String(node.id))
  },
)
const TreeSuffix = defineComponent({
  props: {
    render: { type: Function, required: true },
    option: { type: Object, required: true },
    selected: Boolean,
    checked: Boolean,
  },
  setup(props) {
    return () => props.render({ option: props.option, checked: props.checked, selected: props.selected })
  },
})
</script>
