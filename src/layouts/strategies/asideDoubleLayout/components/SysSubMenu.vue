<template>
  <SysMenu v-model:active="active" :data="data" :collapsed="collapsed" @change="emit('change', $event)" />
</template>
<script setup lang="ts">
import SysMenu from '@/layouts/components/common/SysMenu.vue'
import type { MenuRoute } from '@/router/utils'
defineProps<{ data: MenuRoute[]; collapsed?: boolean }>()
const active = defineModel<string>('active')
const emit = defineEmits<{ change: [value: string] }>()
</script>
