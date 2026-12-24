<template>
  <AppDialog v-model:show="visible" title="安全验证" :loading="verifying" content-class="sm:max-w-[372px]">
    <div class="slider-captcha select-none">
      <!-- 拼图画布区域 -->
      <AppLoadingOverlay :show="loading">
        <div
          ref="canvasRef"
          class="relative w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          :style="{ aspectRatio: `${captcha.width} / ${captcha.height}` }"
        >
          <img
            v-if="captcha.backgroundImage"
            :src="captcha.backgroundImage"
            alt="滑块验证背景"
            class="block h-full w-full pointer-events-none select-none"
            draggable="false"
          />

          <img
            v-if="captcha.puzzleImage"
            :src="captcha.puzzleImage"
            alt="拼图块"
            class="absolute pointer-events-none select-none"
            :class="{ 'transition-all duration-200 ease-out': isResetting }"
            :style="puzzleStyle"
            draggable="false"
          />

          <!-- 状态提示浮层 -->
          <div
            v-if="status === 'success' || status === 'error'"
            class="absolute inset-x-0 bottom-0 py-1.5 text-center text-xs font-medium text-white transition-all"
            :class="status === 'success' ? 'bg-emerald-500/90' : 'bg-rose-500/90'"
          >
            {{ status === 'success' ? '验证通过，正在登录...' : '拼图未对齐，请重试' }}
          </div>

          <!-- 刷新按钮 -->
          <button
            type="button"
            title="换一张"
            :disabled="loading || verifying || status === 'success'"
            class="absolute right-2 top-2 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/65 disabled:cursor-not-allowed disabled:opacity-50"
            @click="loadCaptcha"
          >
            <svg
              viewBox="0 0 24 24"
              class="h-4 w-4"
              :class="{ 'animate-spin': loading }"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
          </button>
        </div>
      </AppLoadingOverlay>

      <!-- 滑块轨道 -->
      <div
        ref="trackRef"
        class="relative mt-4 flex h-11 w-full items-center overflow-hidden rounded-lg border transition-colors"
        :class="[trackStatusClass, { 'slider-shake': status === 'error' }]"
      >
        <div
          class="absolute inset-y-0 left-0 pointer-events-none"
          :class="[fillStatusClass, { 'transition-all duration-200 ease-out': isResetting }]"
          :style="{ width: `${thumbX + THUMB_WIDTH / 2}px` }"
        />

        <div
          class="pointer-events-none relative z-10 w-full text-center text-xs font-medium transition-opacity"
          :class="hintTextClass"
        >
          {{ hintText }}
        </div>

        <button
          type="button"
          aria-label="拖动滑块完成拼图"
          :disabled="loading || verifying || status === 'success' || !captcha.captchaId"
          class="absolute left-0 top-0 z-20 flex h-full cursor-grab items-center justify-center rounded-lg border shadow-sm active:cursor-grabbing disabled:cursor-not-allowed"
          :class="[thumbStatusClass, { 'transition-transform duration-200 ease-out': isResetting }]"
          :style="{
            width: `${THUMB_WIDTH}px`,
            transform: `translate3d(${thumbX}px, 0, 0)`,
            touchAction: 'none',
          }"
          @pointerdown="handlePointerDown"
          @pointermove="handlePointerMove"
          @pointerup="handlePointerUp"
          @pointercancel="handlePointerUp"
        >
          <svg
            v-if="status === 'success'"
            viewBox="0 0 24 24"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <svg
            v-else-if="status === 'error'"
            viewBox="0 0 24 24"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          <svg
            v-else-if="verifying"
            viewBox="0 0 24 24"
            class="h-4 w-4 animate-spin"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
          >
            <circle cx="12" cy="12" r="9" class="opacity-25" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke-linecap="round" />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            class="h-4 w-4"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  </AppDialog>
</template>

<script setup lang="ts">
import { to } from 'await-to-js'
import { generateCaptchaApi, verifyCaptchaApi } from '@/api/common/captcha'

const visible = defineModel<boolean>('show', { required: true })

const emit = defineEmits<{
  success: [captchaToken: string]
}>()

const THUMB_WIDTH = 44

type SliderStatus = 'idle' | 'dragging' | 'verifying' | 'success' | 'error'

const trackRef = useTemplateRef<HTMLDivElement>('trackRef')
const canvasRef = useTemplateRef<HTMLDivElement>('canvasRef')

const loading = ref(false)
const verifying = ref(false)
const isResetting = ref(false)
const status = ref<SliderStatus>('idle')

const captcha = reactive<Api.Captcha.GenerateVO>({
  captchaId: '',
  backgroundImage: '',
  puzzleImage: '',
  width: 320,
  height: 160,
  puzzleSize: 56,
  y: 0,
})

const thumbX = ref(0)
const dragX = ref(0)

let activePointerId: number | null = null
let startClientX = 0
let startClientY = 0
let startTime = 0
let lastSampleTime = 0
let maxTrackTravel = 276
let trail: Api.Captcha.TrailPoint[] = []
let resetTimer: ReturnType<typeof setTimeout> | null = null

const puzzleStyle = computed(() => ({
  top: `${(captcha.y / captcha.height) * 100}%`,
  left: `${(dragX.value / captcha.width) * 100}%`,
  width: `${(captcha.puzzleSize / captcha.width) * 100}%`,
  height: `${(captcha.puzzleSize / captcha.height) * 100}%`,
}))

const hintText = computed(() => {
  if (status.value === 'verifying') return '正在验证...'
  if (status.value === 'success') return '验证成功'
  if (status.value === 'error') return '验证失败，请重试'
  return '向右拖动滑块完成拼图'
})

const hintTextClass = computed(() => {
  if (status.value === 'dragging') return 'opacity-0'
  if (status.value === 'success') return 'text-emerald-700 dark:text-emerald-300'
  if (status.value === 'error') return 'text-rose-600 dark:text-rose-300'
  return 'text-gray-500 dark:text-gray-400'
})

const trackStatusClass = computed(() => {
  if (status.value === 'success')
    return 'border-emerald-400 bg-emerald-50 dark:border-emerald-500/60 dark:bg-emerald-950/40'
  if (status.value === 'error') return 'border-rose-400 bg-rose-50 dark:border-rose-500/60 dark:bg-rose-950/40'
  if (status.value === 'dragging' || status.value === 'verifying') {
    return 'border-primary bg-gray-50 dark:bg-gray-800'
  }
  return 'border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800/80'
})

const fillStatusClass = computed(() => {
  if (status.value === 'success') return 'bg-emerald-500/20'
  if (status.value === 'error') return 'bg-rose-500/20'
  return 'bg-primary/20'
})

const thumbStatusClass = computed(() => {
  if (status.value === 'success') return 'border-emerald-500 bg-emerald-500 text-white'
  if (status.value === 'error') return 'border-rose-500 bg-rose-500 text-white'
  if (status.value === 'dragging' || status.value === 'verifying') {
    return 'border-primary bg-primary text-white'
  }
  return 'border-gray-300 bg-white text-gray-600 hover:border-primary hover:text-primary dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200'
})

function clearTimers() {
  if (resetTimer) {
    clearTimeout(resetTimer)
    resetTimer = null
  }
}

function resetSliderPosition(animated = false) {
  isResetting.value = animated
  thumbX.value = 0
  dragX.value = 0
  activePointerId = null
  trail = []
  if (animated) {
    setTimeout(() => {
      isResetting.value = false
    }, 220)
  }
}

async function loadCaptcha() {
  clearTimers()
  loading.value = true
  status.value = 'idle'
  resetSliderPosition(false)

  const [err, res] = await to(generateCaptchaApi())
  loading.value = false
  if (err || !res) {
    captcha.captchaId = ''
    return
  }

  captcha.captchaId = res.captchaId
  captcha.backgroundImage = res.backgroundImage
  captcha.puzzleImage = res.puzzleImage
  captcha.width = res.width
  captcha.height = res.height
  captcha.puzzleSize = res.puzzleSize
  captcha.y = res.y
}

watch(visible, (open) => {
  if (open) {
    loadCaptcha()
  } else {
    clearTimers()
    status.value = 'idle'
    verifying.value = false
    resetSliderPosition(false)
  }
})

function handlePointerDown(e: PointerEvent) {
  if (loading.value || verifying.value || status.value === 'success' || !captcha.captchaId) return
  if (e.button !== 0 && e.pointerType === 'mouse') return

  clearTimers()
  isResetting.value = false
  status.value = 'dragging'
  activePointerId = e.pointerId
  startClientX = e.clientX
  startClientY = e.clientY
  startTime = performance.now()
  lastSampleTime = startTime

  const trackWidth = trackRef.value?.clientWidth || canvasRef.value?.clientWidth || captcha.width
  maxTrackTravel = Math.max(1, trackWidth - THUMB_WIDTH)
  trail = [{ x: 0, y: 0, t: 0 }]
  ;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
}

function handlePointerMove(e: PointerEvent) {
  if (status.value !== 'dragging' || activePointerId !== e.pointerId) return

  const deltaX = Math.max(0, Math.min(maxTrackTravel, e.clientX - startClientX))
  const maxPuzzleX = Math.max(1, captcha.width - captcha.puzzleSize)
  const nextDragX = (deltaX / maxTrackTravel) * maxPuzzleX

  thumbX.value = deltaX
  dragX.value = nextDragX

  const now = performance.now()
  if (now - lastSampleTime >= 16 && trail.length < 200) {
    lastSampleTime = now
    trail.push({
      x: Math.round(nextDragX * 10) / 10,
      y: Math.round((e.clientY - startClientY) * 10) / 10,
      t: Math.round(now - startTime),
    })
  }
}

async function handlePointerUp(e: PointerEvent) {
  if (status.value !== 'dragging' || activePointerId !== e.pointerId) return
  ;(e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId)
  activePointerId = null

  if (thumbX.value < 5) {
    status.value = 'idle'
    resetSliderPosition(true)
    return
  }

  const duration = Math.max(1, Math.round(performance.now() - startTime))
  const finalX = Math.round(dragX.value * 10) / 10
  if (trail.length < 200) {
    trail.push({
      x: finalX,
      y: Math.round((e.clientY - startClientY) * 10) / 10,
      t: duration,
    })
  }

  status.value = 'verifying'
  verifying.value = true

  const [err, res] = await to(
    verifyCaptchaApi({
      captchaId: captcha.captchaId,
      x: finalX,
      duration,
      trail,
    }),
  )
  verifying.value = false

  if (err || !res?.captchaToken) {
    status.value = 'error'
    resetTimer = setTimeout(() => {
      loadCaptcha()
    }, 650)
    return
  }

  status.value = 'success'
  resetTimer = setTimeout(() => {
    visible.value = false
    emit('success', res.captchaToken)
  }, 380)
}

onBeforeUnmount(() => {
  clearTimers()
})
</script>

<style scoped>
@keyframes slider-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-5px);
  }
  40% {
    transform: translateX(5px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(4px);
  }
}

.slider-shake {
  animation: slider-shake 0.36s ease-in-out;
}
</style>
