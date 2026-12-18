<template>
  <Alert
    ><AlertTitle>{{ title }}</AlertTitle
    ><AlertDescription><slot /></AlertDescription
  ></Alert>
</template>
<script setup lang="ts">
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
defineProps<{ title: string }>()
</script>
