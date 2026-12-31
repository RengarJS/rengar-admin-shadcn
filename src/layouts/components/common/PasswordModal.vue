<template>
  <AppDialog
    v-model:show="show"
    positive-text="确定"
    negative-text="取消"
    :loading
    title="修改密码"
    :on-confirm="handleSubmit"
  >
    <AppForm :model="formValue" :rules ref="formRef" class="py-8">
      <AppFormField path="oldPassword" label="旧密码">
        <AppInput v-model="formValue.oldPassword" type="password" placeholder="请输入旧密码" />
      </AppFormField>
      <AppFormField path="newPassword" label="新密码">
        <AppInput v-model="formValue.newPassword" type="password" placeholder="请输入新密码" />
      </AppFormField>
      <AppFormField path="confirmPassword" label="确认密码">
        <AppInput v-model="formValue.confirmPassword" type="password" placeholder="请再次输入新密码" />
      </AppFormField>
    </AppForm>
  </AppDialog>
</template>

<script setup lang="ts">
import type { FormInst, FormRules } from '@/components/AppForm/types'
import { authPasswordApi } from '@/api/common/auth'
import { to } from 'await-to-js'
import { useRouterHook } from '@/hooks/router'
import { useLoading } from '@/hooks/loading'
import { useAuthStore } from '@/stores'

const show = defineModel<boolean>('show', {
  required: true,
})

const rules: FormRules = {
  oldPassword: {
    required: true,
    message: '请输入旧密码',
    trigger: ['blur', 'input'],
  },
  newPassword: {
    required: true,
    message: '请输入新密码',
    trigger: ['blur', 'input'],
  },
  confirmPassword: {
    required: true,
    validator: (_, value: string) => {
      if (!value) {
        return new Error('请再次输入新密码')
      }
      if (value !== formValue.newPassword) {
        return new Error('两次输入的密码不一致')
      }
      return true
    },
    trigger: ['blur', 'input'],
  },
}

const formValue = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const formRef = useTemplateRef<FormInst>('formRef')

const { loading, startLoading, endLoading } = useLoading()
const { routerReplaceToLogin } = useRouterHook()
const authStore = useAuthStore()

const router = useRouter()
async function handleSubmit() {
  startLoading()
  const [err] = await to(formRef.value!.validate())

  if (err) {
    endLoading()
    return false
  }
  const [err1] = await to(
    authPasswordApi({
      oldPassword: formValue.oldPassword,
      newPassword: formValue.newPassword,
    }),
  )
  endLoading()
  if (err1) {
    return false
  }
  window.$message.success('修改密码成功，请重新登录')
  authStore.reset()
  routerReplaceToLogin(router.currentRoute.value.fullPath)
  return true
}
</script>

<style scoped></style>
