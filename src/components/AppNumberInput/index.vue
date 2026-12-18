<template>
  <Input type="number" class="w-full" :model-value="model ?? ''" :min="min" step="1" @update:model-value="update" />
</template>

<script setup lang="ts">
import { Input } from '@/components/ui/input'
const model = defineModel<number | null>()
const props = defineProps<{ min?: number }>()
function update(value: string | number) {
  if (value === '') {
    model.value = null
    return
  }
  const number = Math.trunc(Number(value))
  if (!Number.isFinite(number)) return
  model.value = props.min === undefined ? number : Math.max(props.min, number)
}
</script>
