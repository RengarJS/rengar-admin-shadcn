<template>
  <Sheet v-model:open="show">
    <SheetContent class="w-full sm:max-w-[420px]"
      ><SheetHeader
        ><SheetTitle>系统配置</SheetTitle
        ><SheetDescription class="sr-only">调整界面外观和布局</SheetDescription></SheetHeader
      >
      <div class="min-h-0 flex-1 overflow-y-auto px-4 space-y-6">
        <div>
          <h3 class="mb-4 border-b pb-2 text-sm font-semibold">布局模式</h3>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <div
                class="flex flex-col cursor-pointer items-center gap-4 rounded p-2"
                :class="[userConfig.layoutMode === 'aside' ? ' border border-primary' : '']"
                @click="handleChangeLayout('aside')"
              >
                <div class="h-[80px] w-full flex gap-2">
                  <div class="w-5 rounded bg-primary"></div>
                  <div class="flex flex-1 flex-col gap-2">
                    <div class="h-5 rounded bg-primary-300"></div>
                    <div class="flex-1 rounded bg-primary-300"></div>
                  </div>
                </div>
                <div>经典布局</div>
              </div>
            </div>
            <div>
              <div
                class="flex flex-col cursor-pointer items-center gap-4 rounded p-2"
                :class="[userConfig.layoutMode === 'top' ? ' border border-primary' : '']"
                @click="handleChangeLayout('top')"
              >
                <div class="h-[80px] w-full flex flex-col gap-2">
                  <div class="h-5 rounded bg-primary"></div>
                  <div class="flex-1 rounded bg-primary-300"></div>
                </div>
                <div>顶部菜单布局</div>
              </div>
            </div>

            <div>
              <div
                class="flex flex-col cursor-pointer items-center gap-4 rounded p-2"
                :class="[userConfig.layoutMode === 'top-aside' ? ' border border-primary' : '']"
                @click="handleChangeLayout('top-aside')"
              >
                <div class="h-[80px] w-full flex gap-2">
                  <div class="w-5 rounded bg-primary"></div>
                  <div class="flex flex-1 flex-col gap-2">
                    <div class="h-5 rounded bg-primary"></div>
                    <div class="flex-1 rounded bg-primary-300"></div>
                  </div>
                </div>
                <div>一级菜单顶部</div>
              </div>
            </div>

            <div>
              <div
                class="flex flex-col cursor-pointer items-center gap-4 rounded p-2"
                :class="[userConfig.layoutMode === 'aside-double' ? ' border border-primary' : '']"
                @click="handleChangeLayout('aside-double')"
              >
                <div class="h-[80px] w-full flex gap-1">
                  <div class="w-5 rounded bg-primary"></div>
                  <div class="w-4 rounded bg-primary"></div>
                  <div class="flex flex-1 flex-col gap-2">
                    <div class="h-5 rounded bg-primary-300"></div>
                    <div class="flex-1 rounded bg-primary-300"></div>
                  </div>
                </div>
                <div>左侧双布局</div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 class="mb-4 border-b pb-2 text-sm font-semibold">路由动画</h3>
          <RadioGroup v-model="userConfig.transitionName">
            <div class="grid grid-cols-2 gap-2">
              <div v-for="item in transitionOptions" :key="item.value">
                <AppRadio :value="item.value">{{ item.label }}</AppRadio>
              </div>
            </div>
          </RadioGroup>
        </div>

        <div>
          <h3 class="mb-4 border-b pb-2 text-sm font-semibold">主题色</h3>
          <div class="flex items-center gap-3">
            <input
              type="color"
              aria-label="主题色"
              :value="userConfig.primaryColor"
              class="h-10 w-14 cursor-pointer rounded-md border"
              @input="handleChangePrimaryColor(($event.target as HTMLInputElement).value)"
            /><span class="font-mono text-sm">{{ userConfig.primaryColor }}</span>
          </div>
        </div>

        <div>
          <h3 class="mb-4 border-b pb-2 text-sm font-semibold">网站配置</h3>
          <div class="flex flex-col gap-5">
            <div class="flex items-center justify-between">
              <div>头部高度</div>
              <AppNumberInput v-model="userConfig.headerHeight" class="w-28" :min="0" />
            </div>
            <div class="flex items-center justify-between">
              <div>标签栏高度</div>
              <AppNumberInput v-model="userConfig.tabHeight" class="w-28" :min="0" />
            </div>
            <div class="flex items-center justify-between">
              <div>侧边栏宽度</div>
              <AppNumberInput v-model="userConfig.asideWidth" class="w-28" :min="0" />
            </div>

            <div class="flex items-center justify-between">
              <div>底部高度</div>
              <AppNumberInput v-model="userConfig.footerHeight" class="w-28" :min="0" />
            </div>

            <div class="flex items-center justify-between">
              <div>间隙</div>
              <AppNumberInput v-model="userConfig.gap" class="w-28" :min="0" />
            </div>

            <div class="flex items-center justify-between">
              <div>显示面包屑</div>
              <Switch v-model="userConfig.showBreadcrumb" />
            </div>

            <div class="flex items-center justify-between">
              <div>显示标签栏</div>
              <Switch v-model="userConfig.showTabs" />
            </div>

            <div class="flex items-center justify-between">
              <div>显示底部</div>
              <Switch v-model="userConfig.showFooter" />
            </div>

            <div class="flex items-center justify-between">
              <div>头部颜色反转</div>
              <Switch v-model="userConfig.invertedHeader" />
            </div>
            <div class="flex items-center justify-between">
              <div>侧边栏颜色反转</div>
              <Switch v-model="userConfig.invertedAside" />
            </div>

            <div class="flex items-center justify-between">
              <div>全局水印</div>
              <Switch v-model="userConfig.showWaterMark" />
            </div>
            <div class="flex items-center justify-between">
              <div>色弱模式</div>
              <Switch v-model="userConfig.colorWeakMode" />
            </div>
            <div class="flex items-center justify-between">
              <div>灰色模式</div>
              <Switch v-model="userConfig.grayMode" />
            </div>
          </div>
        </div>
      </div>
      <SheetFooter>
        <div class="w-full flex justify-between">
          <AppButton @click="handleCopy">复制</AppButton>
          <AppButton variant="outline" @click="handleReset">重置</AppButton>
        </div>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { RadioGroup } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet'
import { useAppStore } from '@/stores'
import { injectTailwindCssVarToGlobal } from '@/utils/theme'
import { useClipboard } from '@vueuse/core'

const show = defineModel<boolean>('show', {
  required: true,
})

const appStore = useAppStore()

const { userConfig } = storeToRefs(appStore)

function handleChangeLayout(layoutMode: App.LayoutMode) {
  appStore.layoutModeChangeAction(layoutMode)
}

const transitionOptions = [
  { label: '淡入淡出', value: 'fade' },
  { label: '从左滑入', value: 'slide-left' },
  { label: '从右滑入', value: 'slide-right' },
  { label: '从上滑入', value: 'slide-up' },
  { label: '从下滑入', value: 'slide-down' },
  { label: '缩放淡入', value: 'scale' },
  { label: '无动画', value: 'none' },
] as const

function handleChangePrimaryColor(color: string) {
  userConfig.value.primaryColor = color
  injectTailwindCssVarToGlobal(color, 'primary')
}

const { copy } = useClipboard()

function handleCopy() {
  const copyStr = `
const userConfig: App.UserConfig = {
  version: ${userConfig.value.version + 1},
  layoutMode: '${userConfig.value.layoutMode}',
  asideWidth: ${userConfig.value.asideWidth},
  headerHeight: ${userConfig.value.headerHeight},
  footerHeight: ${userConfig.value.footerHeight},
  tabHeight: ${userConfig.value.tabHeight},
  gap: ${userConfig.value.gap},
  showTabs: ${userConfig.value.showTabs},
  showBreadcrumb: ${userConfig.value.showBreadcrumb},
  showFooter: ${userConfig.value.showFooter},
  invertedHeader: ${userConfig.value.invertedHeader},
  invertedAside: ${userConfig.value.invertedAside}
}
  `
  copy(copyStr.trim())

  window.$dialog.success({
    title: '复制成功',
    content: '请手动粘贴到 src/config/app.ts 中，覆盖userConfig',
    positiveText: '我知道了',
  })
}

function handleReset() {
  appStore.resetLayoutAndTheme()
}
</script>

<style scoped></style>
