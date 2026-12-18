<template>
  <div
    class="relative size-screen"
    :style="{
      color: primaryColor,
    }"
  >
    <div class="absolute-center">
      <SvgIcon local-icon="i-local-loading" class="text-[60px]" />
    </div>

    <div class="absolute-center h-10 w-10">
      <SvgIcon local-icon="i-local-logo" class="text-[40px]" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { readSavedPrimaryColor } from '@/utils/theme'
import { userConfig } from '@/config/app'
const primaryColor = readSavedPrimaryColor() || userConfig.primaryColor
</script>

<style scoped></style>
