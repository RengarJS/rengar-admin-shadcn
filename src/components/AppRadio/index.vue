<template>
  <label class="flex cursor-pointer items-center gap-2 text-sm"><RadioGroupItem :value="value" /><slot /></label>
</template>
<script setup lang="ts">
import { RadioGroupItem } from '@/components/ui/radio-group'
defineProps<{ value: string | number }>()
</script>
