<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        type="button"
        class="w-full justify-between font-normal"
        role="combobox"
        :aria-expanded="open"
      >
        <span class="truncate">{{ selectedText || placeholder || '请选择' }}</span
        ><ChevronsUpDown class="size-4 opacity-50" />
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-[var(--reka-popover-trigger-width)] max-w-[90vw] p-2">
      <Input v-if="filterable || multiple" v-model="query" placeholder="搜索选项" class="mb-2" />
      <div class="max-h-64 overflow-y-auto">
        <Button v-if="clearable" variant="ghost" type="button" class="w-full justify-start" @click="clear"
          >清空选择</Button
        >
        <Button
          v-for="option in filtered"
          :key="String(option[valueField])"
          variant="ghost"
          type="button"
          class="w-full justify-between font-normal"
          @click="choose(option[valueField])"
        >
          <span class="truncate">{{ option[labelField] }}</span>
          <Check v-if="isSelected(option[valueField])" class="size-4" />
        </Button>
        <p v-if="!filtered.length" class="p-3 text-center text-sm text-muted-foreground">暂无数据</p>
      </div>
    </PopoverContent>
  </Popover>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Check, ChevronsUpDown } from '@lucide/vue'
type Value = string | number
const model = defineModel<Value | Value[] | null>()
const props = withDefaults(
  defineProps<{
    options: any[]
    labelField?: string
    valueField?: string
    placeholder?: string
    multiple?: boolean
    filterable?: boolean
    clearable?: boolean
  }>(),
  { labelField: 'label', valueField: 'value' },
)
const open = ref(false)
const query = ref('')
const filtered = computed(() =>
  props.options.filter((option) => String(option[props.labelField]).toLowerCase().includes(query.value.toLowerCase())),
)
function isSelected(value: Value) {
  return Array.isArray(model.value) ? model.value.includes(value) : model.value === value
}
const selectedText = computed(() =>
  props.options
    .filter((option) => isSelected(option[props.valueField]))
    .map((option) => option[props.labelField])
    .join('、'),
)
function choose(value: Value) {
  if (props.multiple) {
    const selected = Array.isArray(model.value) ? model.value : []
    model.value = isSelected(value) ? selected.filter((item) => item !== value) : [...selected, value]
  } else {
    model.value = value
    open.value = false
  }
}
function clear() {
  model.value = props.multiple ? [] : null
  open.value = false
}
watch(open, (value) => {
  if (!value) query.value = ''
})
</script>
