<template>
  <header
    class="r-layout-header"
    :class="{
      'r-layout--inverted': inverted,
      'r-layout--bordered': bordered,
      'r-layout--absolute': position === 'absolute',
    }"
  >
    <slot />
  </header>
</template>
<script setup lang="ts">
defineProps<{ inverted?: boolean; bordered?: boolean; position?: 'absolute' | 'static' }>()
</script>
