<template>
  <Dialog :open="show" @update:open="updateOpen">
    <DialogContent
      :class="['max-h-[90dvh] overflow-y-auto', contentClass]"
      @escape-key-down="preventWhileLoading"
      @pointer-down-outside="preventWhileLoading"
    >
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription class="sr-only">{{ title }}</DialogDescription>
      </DialogHeader>
      <slot />
      <DialogFooter v-if="onConfirm || $slots.footer">
        <slot name="footer">
          <Button v-if="negativeText" variant="outline" type="button" :disabled="loading" @click="updateOpen(false)">{{
            negativeText
          }}</Button>
          <AppButton v-if="onConfirm" :loading="loading || pending" @click="confirm">{{ positiveText }}</AppButton>
        </slot>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import AppButton from '@/components/AppButton/index.vue'
const show = defineModel<boolean>('show', { required: true })
const props = withDefaults(
  defineProps<{
    title?: string
    positiveText?: string
    negativeText?: string
    loading?: boolean
    contentClass?: string
    onConfirm?: () => boolean | void | Promise<boolean | void>
  }>(),
  { positiveText: '确定', negativeText: '取消' },
)
const emit = defineEmits<{ 'after-enter': []; 'after-leave': [] }>()
const pending = ref(false)
watch(
  show,
  async (open, previous) => {
    await nextTick()
    if (open) emit('after-enter')
    else if (previous) emit('after-leave')
  },
  { immediate: true },
)
function updateOpen(open: boolean) {
  if (!open && (props.loading || pending.value)) return
  show.value = open
}
function preventWhileLoading(event: Event) {
  if (props.loading || pending.value) event.preventDefault()
}
async function confirm() {
  if (pending.value) return
  pending.value = true
  try {
    const result = await props.onConfirm?.()
    if (result === true) show.value = false
  } finally {
    pending.value = false
  }
}
</script>
