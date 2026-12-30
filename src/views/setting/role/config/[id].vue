<template>
  <div class="max-w-[900px]">
    <AppCard title="角色配置" size="sm">
      <Tabs v-model="activeTab" class="gap-4">
        <TabsList>
          <TabsTrigger value="menu">菜单配置</TabsTrigger>
          <TabsTrigger value="api">接口配置</TabsTrigger>
        </TabsList>

        <TabsContent value="menu">
          <AppLoadingOverlay :show="menuLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <AppInput v-model="menuPattern" placeholder="搜索菜单或按钮" clearable class="max-w-[320px]" />
              <AppButton v-role="'btn0014'" :loading="saveMenuLoading" @click="handleSaveMenu">
                保存菜单配置
              </AppButton>
            </div>

            <AppTree v-model:checked-keys="checkedMenuKeys" :data="menuTree" :pattern="menuPattern" checkable />
          </AppLoadingOverlay>
        </TabsContent>

        <TabsContent value="api">
          <AppLoadingOverlay :show="apiLoading">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <AppInput
                v-model="apiPattern"
                placeholder="搜索分组、接口名称、路径或方法"
                clearable
                class="max-w-[320px]"
              />
              <div class="flex flex-wrap items-center gap-2">
                <AppButton variant="outline" size="sm" @click="handleSelectAllApis">全选</AppButton>
                <AppButton variant="outline" size="sm" @click="handleClearAllApis">清空</AppButton>
                <AppButton v-role="'btn0014'" :loading="saveApiLoading" @click="handleSaveApi">
                  保存接口配置
                </AppButton>
              </div>
            </div>

            <div class="space-y-1 text-sm">
              <div v-for="group in filteredApiGroups" :key="group.key">
                <div
                  class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 hover:bg-accent"
                  @click="toggleGroupChecked(group)"
                >
                  <button
                    type="button"
                    class="shrink-0 rounded p-0.5 hover:bg-muted"
                    :aria-label="isGroupExpanded(group.groupName) ? '折叠' : '展开'"
                    @click.stop="toggleGroupExpand(group.groupName)"
                  >
                    <ChevronDown v-if="isGroupExpanded(group.groupName)" class="size-4" />
                    <ChevronRight v-else class="size-4" />
                  </button>
                  <Checkbox
                    :model-value="groupCheckState(group)"
                    class="shrink-0 data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground"
                    @click.stop
                    @update:model-value="toggleGroupChecked(group)"
                  >
                    <Minus v-if="groupCheckState(group) === 'indeterminate'" class="size-3.5" />
                    <Check v-else class="size-3.5" />
                  </Checkbox>
                  <span class="font-medium">{{ group.groupName }}（{{ group.children.length }}）</span>
                </div>

                <div v-show="isGroupExpanded(group.groupName)" class="space-y-1 pl-6">
                  <div
                    v-for="item in group.children"
                    :key="item.key"
                    class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
                    @click="toggleApiChecked(item.key)"
                  >
                    <Checkbox
                      :model-value="checkedApiKeySet.has(item.key)"
                      class="shrink-0"
                      @click.stop
                      @update:model-value="toggleApiChecked(item.key)"
                    />
                    <div class="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge variant="outline" :class="METHOD_BADGE_CLASS[item.method] ?? METHOD_BADGE_FALLBACK_CLASS">
                        {{ item.method }}
                      </Badge>
                      <span>{{ item.name }}</span>
                      <span class="font-mono text-xs text-muted-foreground">{{ item.path }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <p v-if="!filteredApiGroups.length" class="p-6 text-center text-muted-foreground">暂无数据</p>
            </div>
          </AppLoadingOverlay>
        </TabsContent>
      </Tabs>
    </AppCard>
  </div>
</template>

<script setup lang="tsx">
import { apiEnabledListApi } from '@/api/setting/api'
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleApiConfigApi, roleApiConfigDetailApi, roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { selectedTreeIds } from '@/components/AppTree/types'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Check, ChevronDown, ChevronRight, Minus } from '@lucide/vue'
import { to } from 'await-to-js'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

interface ApiLeafNode {
  key: string
  groupName: string
  method: string
  path: string
  name: string
}

interface ApiGroupNode {
  key: string
  groupName: string
  children: ApiLeafNode[]
}

const METHOD_BADGE_CLASS: Record<string, string> = {
  GET: 'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  POST: 'border-green-500/25 bg-green-500/10 text-green-700 dark:text-green-400',
  PUT: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  PATCH: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  DELETE: 'border-destructive/25 bg-destructive/10 text-destructive',
}
const METHOD_BADGE_FALLBACK_CLASS = 'border-border bg-muted text-muted-foreground'

const GROUP_KEY_PREFIX = 'group:'

function buildApiKey(method: string, path: string): string {
  return `${method.toUpperCase()}:${path}`
}

function parseApiKey(key: string): Api.Setting.RoleApiItem | null {
  if (key.startsWith(GROUP_KEY_PREFIX)) return null
  const sepIndex = key.indexOf(':')
  if (sepIndex <= 0) return null
  return {
    method: key.slice(0, sepIndex),
    path: key.slice(sepIndex + 1),
  }
}

const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const activeTab = ref<string>('menu')

// ====== 菜单配置（仅控制前端菜单与按钮显隐）======
const checkedMenuKeys = ref<number[]>([])
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveMenuLoading = ref(false)
const menuPattern = ref('')

function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    const isLeaf = !node.children || node.children.length === 0
    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree
  checkedMenuKeys.value = extractLeafIds(tree, new Set(menuIds))
}

async function handleSaveMenu() {
  saveMenuLoading.value = true
  const menuIds = selectedTreeIds(menuTree.value, new Set(checkedMenuKeys.value))
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds,
    }),
  )

  saveMenuLoading.value = false
  if (err) return
  window.$message.success('菜单配置保存成功')
}

// ====== 接口配置（按 method + path 绑定后端接口）======
const apiLoading = ref(false)
const saveApiLoading = ref(false)
const apiPattern = ref('')
const apiGroups = ref<ApiGroupNode[]>([])
const allApiLeafKeys = ref<string[]>([])
const checkedApiKeys = ref<string[]>([])
const collapsedGroups = ref<Set<string>>(new Set())

const checkedApiKeySet = computed(() => new Set(checkedApiKeys.value))

function buildApiGroups(apis: Api.Setting.ApiItem[]): ApiGroupNode[] {
  const groupMap = new Map<string, Api.Setting.ApiItem[]>()
  for (const item of apis) {
    const groupName = item.group || '默认分组'
    const list = groupMap.get(groupName) ?? []
    list.push(item)
    groupMap.set(groupName, list)
  }

  const groups: ApiGroupNode[] = []
  for (const [groupName, items] of groupMap.entries()) {
    const children: ApiLeafNode[] = items.map((item) => {
      const method = (item.method || 'POST').toUpperCase()
      return {
        key: buildApiKey(method, item.path),
        groupName,
        method,
        path: item.path,
        name: item.name,
      }
    })

    groups.push({
      key: `${GROUP_KEY_PREFIX}${groupName}`,
      groupName,
      children,
    })
  }
  return groups
}

const filteredApiGroups = computed<ApiGroupNode[]>(() => {
  const keyword = apiPattern.value.trim().toLowerCase()
  if (!keyword) return apiGroups.value

  const result: ApiGroupNode[] = []
  for (const group of apiGroups.value) {
    const groupMatched = group.groupName.toLowerCase().includes(keyword)
    const children = groupMatched
      ? group.children
      : group.children.filter(
          (item) =>
            item.name.toLowerCase().includes(keyword) ||
            item.path.toLowerCase().includes(keyword) ||
            item.method.toLowerCase().includes(keyword),
        )
    if (children.length) {
      result.push({
        ...group,
        children,
      })
    }
  }
  return result
})

function isGroupExpanded(groupName: string): boolean {
  if (apiPattern.value.trim()) return true
  return !collapsedGroups.value.has(groupName)
}

function toggleGroupExpand(groupName: string) {
  const next = new Set(collapsedGroups.value)
  if (next.has(groupName)) {
    next.delete(groupName)
  } else {
    next.add(groupName)
  }
  collapsedGroups.value = next
}

function groupCheckState(group: ApiGroupNode): boolean | 'indeterminate' {
  if (!group.children.length) return false
  const checkedCount = group.children.filter((item) => checkedApiKeySet.value.has(item.key)).length
  if (checkedCount === group.children.length) return true
  return checkedCount > 0 ? 'indeterminate' : false
}

function toggleGroupChecked(group: ApiGroupNode) {
  const next = new Set(checkedApiKeys.value)
  const shouldCheck = groupCheckState(group) !== true
  for (const item of group.children) {
    if (shouldCheck) {
      next.add(item.key)
    } else {
      next.delete(item.key)
    }
  }
  checkedApiKeys.value = Array.from(next)
}

function toggleApiChecked(key: string) {
  const next = new Set(checkedApiKeys.value)
  if (next.has(key)) {
    next.delete(key)
  } else {
    next.add(key)
  }
  checkedApiKeys.value = Array.from(next)
}

async function getRoleApis() {
  apiLoading.value = true
  const [apiErr, apis] = await to(apiEnabledListApi())
  const [detailErr, assigned] = await to(roleApiConfigDetailApi(id))
  apiLoading.value = false

  if (apiErr || detailErr) return

  const enabledList = apis ?? []
  apiGroups.value = buildApiGroups(enabledList)

  const validKeySet = new Set(enabledList.map((item) => buildApiKey(item.method || 'POST', item.path)))
  allApiLeafKeys.value = Array.from(validKeySet)

  checkedApiKeys.value = Array.from(
    new Set((assigned ?? []).map((item) => buildApiKey(item.method, item.path)).filter((key) => validKeySet.has(key))),
  )
}

function handleSelectAllApis() {
  checkedApiKeys.value = [...allApiLeafKeys.value]
}

function handleClearAllApis() {
  checkedApiKeys.value = []
}

async function handleSaveApi() {
  saveApiLoading.value = true
  const apis: Api.Setting.RoleApiItem[] = []
  for (const key of checkedApiKeys.value) {
    const parsed = parseApiKey(key)
    if (parsed) {
      apis.push(parsed)
    }
  }

  const [err] = await to(
    roleApiConfigApi({
      id,
      apis,
    }),
  )

  saveApiLoading.value = false
  if (err) return
  window.$message.success('接口配置保存成功')
}

getMenuTree()
getRoleApis()
</script>

<style scoped></style>
