<template>
  <AppDialog
    v-model:show="show"
    :title="currentButton ? '编辑按钮' : '添加按钮'"
    positive-text="确定"
    negative-text="取消"
    :loading
    @after-leave="handleClose"
    :on-confirm="handleSubmit"
  >
    <AppForm ref="formRef" :model="formData" :rules="rules" class="my-8">
      <AppFormField v-if="parent" label="上级菜单">
        <AppInput :model-value="parent?.name" disabled />
      </AppFormField>

      <AppFormField label="按钮名称" path="name">
        <AppInput v-model="formData.name" placeholder="按钮名称" />
      </AppFormField>

      <AppFormField label="排序" path="sort">
        <AppNumberInput v-model="formData.sort" :min="1" placeholder="排序" />
      </AppFormField>

      <AppFormField label="状态" path="status">
        <RadioGroup v-model="formData.status" class="flex flex-wrap items-center gap-4">
          <AppRadio :value="1">启用</AppRadio>
          <AppRadio :value="0">禁用</AppRadio>
        </RadioGroup>
      </AppFormField>
    </AppForm>
  </AppDialog>
</template>

<script setup lang="tsx">
import type { FormInst, FormRules } from '@/components/AppForm/types'
import { RadioGroup } from '@/components/ui/radio-group'
import { menuAddApi, menuEditApi, menuDetailApi } from '@/api/setting/menu'
import { to } from 'await-to-js'

const show = defineModel<boolean>('show', {
  required: true,
})

const { parent, currentButton } = defineProps<{
  parent?: Api.Setting.Menu
  currentButton?: Api.Setting.Menu
}>()

const emit = defineEmits<{
  success: []
}>()

const formData = ref<Recordable>({
  type: 2,
})

watch(show, (val) => {
  if (val && currentButton) {
    getDetail()
  }
})

async function getDetail() {
  const [err, res] = await to(menuDetailApi(currentButton!.id))
  if (err) return
  formData.value = res
}

const formRef = useTemplateRef<FormInst>('formRef')
const rules: FormRules = {
  name: [{ required: true, message: '请输入按钮名称', trigger: ['blur', 'input'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'input'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const loading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return false
  loading.value = true
  const [err] = await to(
    currentButton
      ? menuEditApi(formData.value as Api.Setting.Menu)
      : menuAddApi({
          ...(formData.value as Api.Setting.Menu),
          parentId: parent!.id,
        }),
  )
  loading.value = false
  if (err) return false
  window.$message?.success(`${currentButton ? '编辑' : '新增'}成功`)
  emit('success')
  return true
}

function handleClose() {
  for (const key in formData.value) {
    formData.value[key] = null
  }
  formData.value.type = 2
}
</script>

<style scoped></style>
