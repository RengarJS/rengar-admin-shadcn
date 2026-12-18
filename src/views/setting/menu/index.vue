<template>
  <div>
    <div class="grid grid-cols-1 gap-4 min-[800px]:grid-cols-2 min-[1400px]:grid-cols-3">
      <div>
        <AppLoadingOverlay :show="menuLoading">
          <AppCard title="菜单管理" size="sm">
            <template #header-extra>
              <AppButton v-role="'btn0001'" size="sm" @click="handleAddMenu(1)">添加顶级菜单</AppButton>
            </template>

            <div class="my-4">
              <AppInput v-model="pattern" placeholder="搜索菜单" />
            </div>

            <AppTree
              v-model:selected-keys="selectedKeys"
              :data="menuTree"
              :pattern
              :render-suffix="renderSuffix"
              @select="handleSelect"
            >
            </AppTree>
          </AppCard>
        </AppLoadingOverlay>
      </div>

      <div>
        <AppCard size="sm" :title="currentMenu?.name">
          <AppNotice v-if="!currentMenu" title="温馨提示">点击菜单开始</AppNotice>
          <template v-if="currentMenu" #header-extra>
            <div class="flex flex-wrap items-center gap-2">
              <AppButton variant="outline" v-role="'btn0002'" size="sm" @click="handleAddMenu(2)">添加子菜单</AppButton>
              <AppButton variant="outline" v-role="'btn0003'" size="sm" @click="handleRemoveMenu">删除</AppButton>
            </div>
          </template>

          <AppForm v-if="currentMenu" ref="formRef" :model="formData" :rules class="my-4">
            <AppFormField label="菜单名称" path="name">
              <AppInput v-model="formData.name" placeholder="菜单名称" />
            </AppFormField>
            <AppFormField label="菜单code" path="code">
              <div class="w-full flex items-center gap-4">
                <AppInput v-model="formData.code" disabled placeholder="菜单code" class="flex-1" />
                <SvgIcon
                  icon="tabler:copy"
                  class="cursor-pointer text-base text-primary"
                  @click="handleCopy(formData.code)"
                />
              </div>
            </AppFormField>

            <AppFormField label="排序" path="sort">
              <AppNumberInput v-model="formData.sort" :min="1" placeholder="序号" />
            </AppFormField>

            <AppFormField label="状态" path="status">
              <RadioGroup v-model="formData.status" class="flex flex-wrap items-center gap-4">
                <AppRadio :value="1">启用</AppRadio>
                <AppRadio :value="0">禁用</AppRadio>
              </RadioGroup>
            </AppFormField>

            <AppFormField>
              <div class="w-full flex-center">
                <AppButton
                  v-role="'btn0004'"
                  :loading="menuEditLoading"
                  attr-type="button"
                  size="sm"
                  @click="handleSubmit"
                  >保存
                </AppButton>
              </div>
            </AppFormField>
          </AppForm>
        </AppCard>
      </div>

      <div>
        <AppCard size="sm" title="按钮管理">
          <AppNotice v-if="!currentMenu" title="温馨提示">点击菜单开始</AppNotice>
          <template v-if="currentMenu" #header-extra>
            <div class="flex flex-wrap items-center gap-2">
              <AppButton variant="outline" v-role="'btn0006'" size="sm" @click="handleButtonAdd">添加按钮</AppButton>
            </div>
          </template>

          <AppDataTable v-if="currentMenu" class="mt-4" :columns :data="buttonList" :loading="buttonLoading">
          </AppDataTable>
        </AppCard>
      </div>
    </div>

    <MenuAddModal v-model:show="showMemuModal" :type="addType" :parent="currentMenu" @success="getMenuTree" />
    <ButtonAddModal
      v-model:show="showButtonModal"
      :parent="currentMenu"
      :current-button="currentButton"
      @success="getButtonList"
    />
  </div>
</template>

<script setup lang="tsx">
import type { FormInst, FormRules } from '@/components/AppForm/types'
import type { DataTableColumns } from '@/components/AppDataTable/types'
import type { TreeOption } from '@/components/AppTree/types'
import { RadioGroup } from '@/components/ui/radio-group'
import AppButton from '@/components/AppButton/index.vue'
import StatusBadge from '@/components/StatusBadge/index.vue'
import { menuTreeApi, menuEditApi, menuDeleteApi, buttonListApi } from '@/api/setting/menu'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { withModifiers } from 'vue'
import { useClipboard } from '@vueuse/core'
import { to } from 'await-to-js'
import { cloneDeep } from 'es-toolkit'
import MenuAddModal from './components/MenuAddModal.vue'
import ButtonAddModal from './components/ButtonAddModal.vue'

definePage({
  meta: {
    title: '菜单设置',
    order: 1,
    roles: 'menu0002',
  },
})

const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const selectedKeys = ref<number[]>([])

const formData = ref<Api.Setting.Menu | Recordable>({})
const currentMenu = ref<Api.Setting.Menu>()

async function getMenuTree() {
  menuLoading.value = true
  const [err, data] = await to(menuTreeApi())
  menuLoading.value = false
  if (err) return
  menuTree.value = data
}
getMenuTree()

function renderSuffix(info: { option: TreeOption; checked: boolean; selected: boolean }) {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-sm text-primary">{info.option.code}</span>
      <SvgIcon
        icon="tabler:copy"
        class="cursor-pointer text-base text-primary"
        onClick={withModifiers(() => {
          handleCopy(info.option.code as string)
        }, ['stop'])}
      />
    </div>
  )
}

const { copy } = useClipboard()
async function handleCopy(text: string) {
  const [err] = await to(copy(text))
  if (err) {
    window.$message?.error('复制失败')
  } else {
    window.$message?.success('复制成功')
  }
}

const pattern = ref('')

function handleSelect(_keys: Array<string | number>, options: Array<TreeOption | null>) {
  const option = options[0]
  currentMenu.value = option ? (option as unknown as Api.Setting.Menu) : undefined
  formData.value = option ? cloneDeep(option) : {}
}

function resetTreeSelect() {
  currentMenu.value = undefined
  selectedKeys.value = []
}

const showMemuModal = ref(false)
const addType = ref<1 | 2>(1)
function handleAddMenu(type: 1 | 2) {
  addType.value = type
  showMemuModal.value = true
}

const formRef = useTemplateRef<FormInst>('formRef')
const rules: FormRules = {
  name: [{ required: true, message: '请输入菜单名称', trigger: ['blur', 'input'] }],
  sort: [{ required: true, message: '请输入排序', type: 'number', trigger: ['blur', 'input'] }],
  status: [{ required: true, message: '请选择状态', type: 'number', trigger: ['blur', 'change'] }],
}

const menuEditLoading = ref(false)
async function handleSubmit() {
  const [validErr] = await to(formRef.value!.validate())
  if (validErr) return
  menuEditLoading.value = true
  const [err] = await to(menuEditApi(formData.value as Api.Setting.Menu))
  menuEditLoading.value = false
  if (err) return
  window.$message?.success('保存成功')
  getMenuTree()
}

function handleRemoveMenu() {
  const dialogInstance = window.$dialog.warning({
    title: '温馨提示',
    content: `确定要删除“${currentMenu.value?.name}”吗？`,
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      dialogInstance.loading = true
      const [err] = await to(menuDeleteApi(currentMenu.value!.id))
      dialogInstance.loading = false
      if (err) return false
      window.$message.success('删除成功')
      getMenuTree()
      resetTreeSelect()
      return true
    },
  })
}

const showButtonModal = ref(false)
const currentButton = ref<Api.Setting.Menu>()
const buttonList = ref<Api.Setting.Menu[]>([])

const columns: DataTableColumns<Api.Setting.Menu> = [
  {
    title: '按钮名称',
    key: 'name',
  },
  {
    title: '按钮code',
    key: 'code',
    render(row) {
      return (
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-primary">{row.code}</span>
          <SvgIcon
            icon="tabler:copy"
            class="cursor-pointer text-base text-primary"
            onClick={withModifiers(() => {
              handleCopy(row.code)
            }, ['stop'])}
          />
        </div>
      )
    },
  },
  {
    title: '排序',
    key: 'sort',
  },
  {
    title: '状态',
    key: 'status',
    render(row) {
      return <StatusBadge active={row.status === 1}>{row.status === 1 ? '启用' : '禁用'}</StatusBadge>
    },
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    render(row) {
      return (
        <div class="flex flex-wrap items-center gap-2">
          <AppButton variant="ghost" v-role={'btn0007'} size="sm" onClick={() => handleButtonEdit(row)}>
            编辑
          </AppButton>
          <AppButton variant="destructive" v-role={'btn0008'} size="sm" onClick={() => handleButtonDelete(row)}>
            删除
          </AppButton>
        </div>
      )
    },
  },
]

const buttonLoading = ref(false)
async function getButtonList() {
  buttonLoading.value = true
  const [err, data] = await to(buttonListApi(currentMenu.value!.id))
  buttonLoading.value = false
  if (err) {
    buttonList.value = []
    return
  }
  buttonList.value = data
}
function handleButtonAdd() {
  currentButton.value = undefined
  showButtonModal.value = true
}

watch(currentMenu, (val) => {
  if (!val) return
  getButtonList()
})

function handleButtonEdit(data: Api.Setting.Menu) {
  currentButton.value = data
  showButtonModal.value = true
}

function handleButtonDelete(data: Api.Setting.Menu) {
  const dialogInstance = window.$dialog.warning({
    title: '温馨提示',
    content: `确定要删除“${data.name}”吗？`,
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      dialogInstance.loading = true
      const [err] = await to(menuDeleteApi(data.id))
      dialogInstance.loading = false
      if (err) return false
      window.$message.success('删除成功')
      getButtonList()
      return true
    },
  })
}
</script>

<style scoped></style>
