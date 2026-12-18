<template>
  <Badge
    :class="
      active
        ? 'border-green-500/25 bg-green-500/10 text-green-700 dark:text-green-400'
        : 'border-destructive/25 bg-destructive/10 text-destructive'
    "
    variant="outline"
    ><slot
  /></Badge>
</template>
<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
defineProps<{ active: boolean }>()
</script>
