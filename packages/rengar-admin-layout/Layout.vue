<template>
  <div
    class="r-layout"
    :class="{
      'r-layout--sider': hasSider,
      'r-layout--embedded': embedded,
      'r-layout--absolute': position === 'absolute',
    }"
  >
    <slot />
  </div>
</template>
<script setup lang="ts">
defineProps<{ embedded?: boolean; hasSider?: boolean; position?: 'absolute' | 'static' }>()
</script>
