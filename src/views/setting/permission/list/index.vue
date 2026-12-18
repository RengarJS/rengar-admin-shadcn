<template>
  <AppCard>
    <AppDataTable class="mt-4" :columns :data="tableData" :loading :pagination :scroll-x="620"></AppDataTable>
  </AppCard>
</template>

<script setup lang="tsx">
import type { DataTableColumns } from '@/components/AppDataTable/types'
import StatusBadge from '@/components/StatusBadge/index.vue'
import { permissionPageListApi } from '@/api/setting/permission'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '权限列表',
    hideInMenu: true,
    activeMenu: '/setting/permission',
  },
})

const loading = ref(false)
const tableData = ref<Api.Setting.Permission[]>([])
const columns: DataTableColumns<Api.Setting.Permission> = [
  {
    title: 'id',
    key: 'id',
    width: 120,
  },
  {
    title: '权限名',
    key: 'name',
  },
  {
    title: '路由',
    key: 'path',
  },
  {
    title: '状态',
    key: 'status',
    width: 120,
    render(row) {
      return <StatusBadge active={row.status === 1}>{row.status === 1 ? '启用' : '禁用'}</StatusBadge>
    },
  },
  // {
  //   title: '操作',
  //   key: 'operation',
  //   width: 260,
  //   fixed: 'right',
  //   render(row) {
  //     return (
  //       <div class="flex flex-wrap items-center gap-2">
  //         <AppButton  onClick={() => handleEdit(row)}>
  //           编辑
  //         </AppButton>
  //         <AppButton  onClick={() => handlePassword(row)}>
  //           修改密码
  //         </AppButton>
  //         <AppButton variant="destructive"  onClick={() => handleDelete(row)}>
  //           删除
  //         </AppButton>
  //       </div>
  //     )
  //   },
  // },
]

const pagination = reactive({
  page: 1,
  pageSize: 10,
  itemCount: 0,
  onChange: (page: number) => {
    pagination.page = page
    getPageList()
  },
})

async function getPageList() {
  loading.value = true
  const [err, data] = await to(
    permissionPageListApi({
      current: pagination.page,
      size: pagination.pageSize,
    }),
  )
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.itemCount = data.total
}

getPageList()
</script>

<style scoped></style>
