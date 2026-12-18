<template>
  <div :class="['relative min-w-0 w-full', $attrs.class]">
    <Input
      v-model="input"
      v-bind="{ ...$attrs, class: undefined }"
      :type="visible ? 'text' : type"
      :disabled="disabled"
      :class="[clearable || type === 'password' ? 'pr-16' : '', size === 'lg' ? 'h-10' : '']"
    />
    <div
      v-if="clearable || type === 'password'"
      class="absolute inset-y-0 right-2 flex items-center gap-1 text-muted-foreground"
    >
      <button v-if="clearable && input && !disabled" type="button" aria-label="清空" @click="input = ''">
        <X class="size-4" />
      </button>
      <button
        v-if="type === 'password'"
        type="button"
        aria-label="切换密码可见性"
        :disabled="disabled"
        @click="visible = !visible"
      >
        <EyeOff v-if="visible" class="size-4" /><Eye v-else class="size-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Eye, EyeOff, X } from '@lucide/vue'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null
    type?: string
    disabled?: boolean
    clearable?: boolean
    size?: 'lg' | 'sm'
  }>(),
  { type: 'text' },
)
const emit = defineEmits<{ 'update:modelValue': [value: string | number] }>()
const input = computed({
  get: () => props.modelValue ?? '',
  set: (value) => emit('update:modelValue', value),
})
const visible = ref(false)
</script>
