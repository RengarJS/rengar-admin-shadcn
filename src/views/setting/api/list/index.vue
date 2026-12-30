<template>
  <AppCard>
    <form class="flex flex-wrap items-center gap-x-4 gap-y-3" @submit.prevent="handleSearch">
      <div class="flex items-center gap-2">
        <span class="shrink-0 text-sm text-muted-foreground">模块分组</span>
        <AppInput v-model="searchForm.group" placeholder="请输入分组" clearable class="w-[160px]" />
      </div>
      <div class="flex items-center gap-2">
        <span class="shrink-0 text-sm text-muted-foreground">接口名称</span>
        <AppInput v-model="searchForm.name" placeholder="请输入接口名称" clearable class="w-[180px]" />
      </div>
      <div class="flex items-center gap-2">
        <span class="shrink-0 text-sm text-muted-foreground">请求方法</span>
        <div class="w-[120px]">
          <AppSelect
            :model-value="searchForm.method"
            :options="methodOptions"
            placeholder="全部"
            clearable
            @update:model-value="searchForm.method = typeof $event === 'string' ? $event : null"
          />
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="shrink-0 text-sm text-muted-foreground">路由</span>
        <AppInput v-model="searchForm.path" placeholder="请输入路由" clearable class="w-[180px]" />
      </div>
      <div class="flex items-center gap-2">
        <span class="shrink-0 text-sm text-muted-foreground">状态</span>
        <div class="w-[110px]">
          <AppSelect
            :model-value="searchForm.status"
            :options="statusOptions"
            placeholder="全部"
            clearable
            @update:model-value="searchForm.status = $event === 0 || $event === 1 ? $event : null"
          />
        </div>
      </div>
      <div class="flex items-center gap-2">
        <AppButton attr-type="submit">查询</AppButton>
        <AppButton variant="outline" @click="handleReset">重置</AppButton>
      </div>
    </form>

    <AppDataTable class="mt-4" :columns :data="tableData" :loading :pagination :scroll-x="760"></AppDataTable>
  </AppCard>
</template>

<script setup lang="tsx">
import type { DataTableColumns } from '@/components/AppDataTable/types'
import { Badge } from '@/components/ui/badge'
import StatusBadge from '@/components/StatusBadge/index.vue'
import { apiPageListApi } from '@/api/setting/api'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '接口列表',
    hideInMenu: true,
    activeMenu: '/setting/api',
  },
})

const METHOD_BADGE_CLASS: Record<string, string> = {
  GET: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  POST: 'border-green-500/25 bg-green-500/10 text-green-700 dark:text-green-400',
  PUT: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  PATCH: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  DELETE: 'border-destructive/25 bg-destructive/10 text-destructive',
}
const METHOD_BADGE_FALLBACK_CLASS = 'border-border bg-muted text-muted-foreground'

const methodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'PATCH', value: 'PATCH' },
  { label: 'DELETE', value: 'DELETE' },
]

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const searchForm = reactive<{
  group: string
  name: string
  method: string | null
  path: string
  status: Api.Common.EnableStatus | null
}>({
  group: '',
  name: '',
  method: null,
  path: '',
  status: null,
})

const loading = ref(false)
const tableData = ref<Api.Setting.ApiItem[]>([])
const columns: DataTableColumns<Api.Setting.ApiItem> = [
  {
    title: 'id',
    key: 'id',
    width: 80,
  },
  {
    title: '模块分组',
    key: 'group',
    width: 120,
    render(row) {
      return <Badge variant="secondary">{row.group}</Badge>
    },
  },
  {
    title: '接口名称',
    key: 'name',
  },
  {
    title: '请求方法',
    key: 'method',
    width: 110,
    render(row) {
      const method = (row.method || 'POST').toUpperCase()
      return (
        <Badge variant="outline" class={METHOD_BADGE_CLASS[method] ?? METHOD_BADGE_FALLBACK_CLASS}>
          {method}
        </Badge>
      )
    },
  },
  {
    title: '路由',
    key: 'path',
    render(row) {
      return <span class="font-mono text-xs">{row.path}</span>
    },
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render(row) {
      return <StatusBadge active={row.status === 1}>{row.status === 1 ? '启用' : '禁用'}</StatusBadge>
    },
  },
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
  const params: Api.Common.PageDTO = {
    current: pagination.page,
    size: pagination.pageSize,
  }
  if (searchForm.group.trim()) params.group = searchForm.group.trim()
  if (searchForm.name.trim()) params.name = searchForm.name.trim()
  if (searchForm.method) params.method = searchForm.method
  if (searchForm.path.trim()) params.path = searchForm.path.trim()
  if (searchForm.status !== null) params.status = searchForm.status

  const [err, data] = await to(apiPageListApi(params))
  loading.value = false
  if (err) {
    tableData.value = []
    return
  }
  tableData.value = data.records
  pagination.itemCount = data.total
}

function handleSearch() {
  pagination.page = 1
  getPageList()
}

function handleReset() {
  searchForm.group = ''
  searchForm.name = ''
  searchForm.method = null
  searchForm.path = ''
  searchForm.status = null
  pagination.page = 1
  getPageList()
}

getPageList()
</script>

<style scoped></style>
