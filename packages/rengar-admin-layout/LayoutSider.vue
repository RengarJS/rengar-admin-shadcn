<template>
  <aside
    class="r-layout-sider"
    :class="{
      'r-layout--inverted': inverted,
      'r-layout--bordered': bordered,
      'r-layout--absolute': position === 'absolute',
      'r-layout-sider--transitioning': transitioning,
    }"
    :style="{ width: size }"
    @transitionrun="onTransitionRun"
    @transitionend="onTransitionEnd"
    @transitioncancel="onTransitionEnd"
  >
    <div class="r-layout-sider__content" :style="contentStyle"><slot /></div>
  </aside>
</template>
<script setup lang="ts">
import { computed, ref, type StyleValue } from 'vue'
const props = withDefaults(
  defineProps<{
    width?: number | string
    collapsedWidth?: number | string
    collapsed?: boolean
    inverted?: boolean
    bordered?: boolean
    position?: 'absolute' | 'static'
    contentStyle?: StyleValue
  }>(),
  { width: 272, collapsedWidth: 64 },
)
const transitioning = ref(false)
function onTransitionRun(event: TransitionEvent) {
  if (event.target === event.currentTarget && event.propertyName === 'width') transitioning.value = true
}
function onTransitionEnd(event: TransitionEvent) {
  if (event.target === event.currentTarget && event.propertyName === 'width') transitioning.value = false
}
const size = computed(() => {
  const width = props.collapsed ? props.collapsedWidth : props.width
  return typeof width === 'number' ? `${width}px` : width
})
</script>
