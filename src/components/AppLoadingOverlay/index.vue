<template>
  <div class="relative" :aria-busy="show">
    <slot />
    <div v-if="show" class="absolute inset-0 z-10 flex-center rounded-md bg-background/65">
      <LoaderCircle class="size-6 animate-spin text-primary" aria-label="加载中" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
defineProps<{ show: boolean }>()
</script>
