<template>
  <Card :class="size === 'sm' ? 'gap-3 py-4' : 'gap-4 py-5'">
    <CardHeader v-if="title || $slots['header-extra']" class="flex flex-row items-center justify-between gap-2 px-5">
      <CardTitle>{{ title }}</CardTitle>
      <slot name="header-extra" />
    </CardHeader>
    <CardContent :class="['px-5', contentClass]"><slot /></CardContent>
    <CardFooter v-if="$slots.footer" class="px-5"><slot name="footer" /></CardFooter>
  </Card>
</template>

<script setup lang="ts">
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
defineProps<{ title?: string; size?: 'sm' | 'lg'; contentClass?: string }>()
</script>
