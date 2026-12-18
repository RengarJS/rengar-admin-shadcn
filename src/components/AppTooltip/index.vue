<template>
  <Tooltip>
    <TooltipTrigger as-child><slot name="trigger" /></TooltipTrigger>
    <TooltipContent :side="placement"><slot /></TooltipContent>
  </Tooltip>
</template>

<script setup lang="ts">
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
defineProps<{ placement?: 'top' | 'right' | 'bottom' | 'left' }>()
</script>
