<template>
  <div class="flex-center flex-y gap-8 h-screen">
    <img :src="Icon" alt="" class="w-[280px]" />
    <span class="text-2xl text-muted-foreground">页面找不到了</span>
    <div class="flex flex-wrap items-center gap-10">
      <AppButton variant="outline" @click="handleBack">返回上一页</AppButton>
      <AppButton @click="handleHome">返回首页</AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '@/assets/svg-icons/404.svg'

definePage({
  meta: {
    title: '404',
    hideInMenu: true,
    hideInTab: true,
    constant: true,
    layout: false,
  },
})

const router = useRouter()

function handleBack() {
  router.back()
}

function handleHome() {
  router.replace('/')
}
</script>

<style scoped></style>
