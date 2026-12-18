<template>
  <component v-if="bundledIcon" :is="bundledIcon" v-bind="$attrs" @click="emit('click', $event)" />
  <Icon v-else-if="typeof icon === 'string'" :icon="formatIcon(icon)" v-bind="$attrs" @click="emit('click', $event)" />
  <component :is="icon" v-else-if="icon" v-bind="$attrs" @click="emit('click', $event)" />
  <span
    v-else-if="localUrl"
    aria-hidden="true"
    class="inline-block size-[1em] shrink-0 bg-current"
    :style="maskStyle"
    v-bind="$attrs"
    @click="emit('click', $event)"
  />
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { bundledIcons } from './icons'
import type { Component } from 'vue'
defineOptions({ inheritAttrs: false })
const emit = defineEmits<{ click: [event: MouseEvent] }>()
const props = defineProps<{ icon?: string | Component; localIcon?: string }>()
const localIcons = import.meta.glob<string>('/src/assets/svg-icons/**/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})
function formatIcon(value: string) {
  const name = value.replace(/^i-/, '')
  return name.includes(':') ? name : name.replace('-', ':')
}
const bundledIcon = computed(() => (typeof props.icon === 'string' ? bundledIcons[formatIcon(props.icon)] : undefined))
const localUrl = computed(() => {
  const name = props.localIcon?.replace(/^(?:i-)?local-/, '')
  return name ? localIcons['/src/assets/svg-icons/' + name + '.svg'] : undefined
})
const maskStyle = computed(() => ({
  mask: 'url("' + localUrl.value + '") center / contain no-repeat',
  WebkitMask: 'url("' + localUrl.value + '") center / contain no-repeat',
}))
</script>
