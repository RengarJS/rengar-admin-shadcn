<template>
  <main class="r-layout-content" :class="{ 'r-layout--absolute': position === 'absolute' }">
    <div class="r-layout-content__inner" :style="contentStyle"><slot /></div>
  </main>
</template>
<script setup lang="ts">
import type { StyleValue } from 'vue'

defineProps<{ position?: 'absolute' | 'static'; contentStyle?: StyleValue }>()
</script>
