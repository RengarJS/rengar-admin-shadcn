export {}
declare global {
  interface Window {
    $loadingBar: typeof import('@/utils/feedback').loadingBar
    $dialog: typeof import('@/utils/feedback').dialog
    $message: typeof import('vue-sonner').toast
  }
}
