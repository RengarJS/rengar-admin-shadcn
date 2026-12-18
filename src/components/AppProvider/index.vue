<template>
  <ConfigProvider locale="zh-CN">
    <TooltipProvider :delay-duration="250">
      <AppWaterMark />
      <App />
      <Toaster :theme="appStore.theme" position="top-right" rich-colors close-button />
      <div v-if="navigationLoading" class="fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-primary/20">
        <div class="h-full w-1/3 animate-pulse rounded-full bg-primary" />
      </div>
      <AlertDialog :open="Boolean(activeDialog)" @update:open="(value) => !value && closeDialog()">
        <AlertDialogContent v-if="activeDialog">
          <AlertDialogHeader>
            <AlertDialogTitle>{{ activeDialog.title }}</AlertDialogTitle>
            <AlertDialogDescription>{{ activeDialog.content }}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              v-if="activeDialog.negativeText"
              type="button"
              variant="outline"
              :disabled="activeDialog.loading"
              @click="closeDialog"
              >{{ activeDialog.negativeText }}</Button
            >
            <AppButton :loading="activeDialog.loading" @click="confirmDialog">{{
              activeDialog.positiveText || '确定'
            }}</AppButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  </ConfigProvider>
</template>

<script setup lang="ts">
import App from '@/App.vue'
import AppWaterMark from '@/layouts/components/AppWaterMark.vue'
import { useAppStore } from '@/stores'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ConfigProvider } from 'reka-ui'
import { Toaster } from '@/components/ui/sonner'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import AppButton from '@/components/AppButton/index.vue'
import { activeDialog, closeDialog, confirmDialog, navigationLoading } from '@/utils/feedback'
const appStore = useAppStore()
</script>
