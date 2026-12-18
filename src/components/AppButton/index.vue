<template>
  <Button
    :variant="variant"
    :size="size"
    :disabled="disabled || loading"
    :type="attrType"
    :class="{ 'w-full': block }"
    @click="emit('click', $event)"
  >
    <LoaderCircle v-if="loading" class="animate-spin" />
    <slot />
  </Button>
</template>

<script setup lang="ts">
import { Button, type ButtonVariants } from '@/components/ui/button'
import { LoaderCircle } from '@lucide/vue'
const emit = defineEmits<{ click: [event: MouseEvent] }>()

withDefaults(
  defineProps<{
    variant?: ButtonVariants['variant']
    size?: ButtonVariants['size']
    disabled?: boolean
    loading?: boolean
    block?: boolean
    attrType?: 'button' | 'submit' | 'reset'
  }>(),
  { attrType: 'button' },
)
</script>
