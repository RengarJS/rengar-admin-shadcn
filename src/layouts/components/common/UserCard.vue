<template>
  <DropdownMenu
    ><DropdownMenuTrigger as-child>
      <button type="button" class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 hover:text-primary">
        <SvgIcon icon="line-md:account" class="text-xl" />
        <span v-if="!appStore.isMobile" class="max-w-[120px] truncate text-base">{{ authStore.user?.username }}</span>
      </button> </DropdownMenuTrigger
    ><DropdownMenuContent align="end"
      ><DropdownMenuItem v-for="item in options" :key="item.key" @select="handleSelect(item.key)">{{
        item.label
      }}</DropdownMenuItem></DropdownMenuContent
    ></DropdownMenu
  >

  <PasswordModal v-model:show="showModal" />
</template>

<script setup lang="ts">
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { useAuthStore, useAppStore } from '@/stores'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import PasswordModal from './PasswordModal.vue'

const authStore = useAuthStore()
const appStore = useAppStore()

const options = [
  {
    label: '修改密码',
    key: 'password',
  },
  {
    label: '退出登录',
    key: 'loginout',
  },
]

function handleSelect(key: string) {
  switch (key) {
    case 'password':
      handleChangePassword()
      break
    case 'loginout':
      handleLoginOut()
      break
  }
}

const showModal = ref(false)
function handleChangePassword() {
  showModal.value = true
}

const { routerReplaceToLogin } = useRouterHook()

const router = useRouter()
function handleLoginOut() {
  const dialogInstance = window.$dialog.warning({
    title: '温馨提示',
    content: '确定要退出登录吗？',
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      dialogInstance.loading = true
      const [err] = await to(authStore.authLoginOutAction())
      dialogInstance.loading = false
      if (err) return false
      window.$message.success('退出登录成功')
      routerReplaceToLogin(router.currentRoute.value.fullPath)
      return true
    },
  })
}
</script>

<style scoped></style>
