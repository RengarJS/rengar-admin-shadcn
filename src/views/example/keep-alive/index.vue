<template>
  <AppCard class="h-full">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-primary">当前计数：{{ count }}</span>
      <AppButton @click="count++">增加</AppButton>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
definePage({
  meta: {
    title: 'keep-alive',
    keepAlive: true,
    order: 1,
  },
})

const count = ref(0)
</script>

<style scoped></style>
