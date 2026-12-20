<template>
  <footer
    class="r-layout-footer"
    :class="{
      'r-layout--inverted': inverted,
      'r-layout--bordered': bordered,
      'r-layout--absolute': position === 'absolute',
    }"
  >
    <slot />
  </footer>
</template>
<script setup lang="ts">
defineProps<{ inverted?: boolean; bordered?: boolean; position?: 'absolute' | 'static' }>()
</script>
