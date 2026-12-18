import { reactive, ref, shallowRef } from 'vue'

interface ConfirmOptions {
  title: string
  content: string
  positiveText?: string
  negativeText?: string
  onPositiveClick?: () => boolean | void | Promise<boolean | void>
}
export interface ConfirmDialog extends ConfirmOptions {
  loading: boolean
  tone: 'warning' | 'success'
}
export const activeDialog = shallowRef<ConfirmDialog>()
const queue: ConfirmDialog[] = []
function showDialog(options: ConfirmOptions, tone: ConfirmDialog['tone']) {
  const dialog = reactive({ ...options, loading: false, tone })
  queue.push(dialog)
  if (!activeDialog.value) activeDialog.value = queue[0]
  return dialog
}
export const dialog = {
  warning: (options: ConfirmOptions) => showDialog(options, 'warning'),
  success: (options: ConfirmOptions) => showDialog(options, 'success'),
}
export function closeDialog() {
  if (activeDialog.value?.loading) return
  queue.shift()
  activeDialog.value = queue[0]
}
export async function confirmDialog() {
  const current = activeDialog.value
  if (!current || current.loading) return
  current.loading = true
  try {
    const result = await current.onPositiveClick?.()
    current.loading = false
    if (result !== false) closeDialog()
  } finally {
    current.loading = false
  }
}
export const navigationLoading = ref(false)
export const loadingBar = {
  start: () => {
    navigationLoading.value = true
  },
  finish: () => {
    navigationLoading.value = false
  },
  error: () => {
    navigationLoading.value = false
  },
}
