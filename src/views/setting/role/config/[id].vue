<template>
  <div class="max-w-[600px]">
    <AppLoadingOverlay :show="menuLoading">
      <AppCard title="菜单管理" size="sm">
        <template #header-extra>
          <AppButton v-role="'btn0014'" :loading="saveLoading" @click="handleSave"> 保存 </AppButton>
        </template>

        <div class="my-4">
          <AppInput v-model="pattern" placeholder="搜索菜单" />
        </div>

        <AppTree v-model:checked-keys="checkedKeys" :data="menuTree" :pattern="pattern" checkable />
      </AppCard>
    </AppLoadingOverlay>
  </div>
</template>

<script setup lang="tsx">
import AppButton from '@/components/AppButton/index.vue'
import { menuButtonEnabledTreeApi } from '@/api/setting/menu'
import { roleConfigApi, roleConfigDetailApi } from '@/api/setting/role'
import { to } from 'await-to-js'
import { ref } from 'vue'
import { selectedTreeIds } from '@/components/AppTree/types'

definePage({
  meta: {
    title: '角色配置',
    hideInMenu: true,
    activeMenu: '/setting/role',
    roles: 'menu0007',
  },
})

// ====== Props & Refs ======
const route = useRoute<'/setting/role/config/[id]'>()
const id = Number(route.params.id)
const checkedKeys = ref<number[]>([])
const menuTree = ref<Api.Setting.MenuTree[]>([])
const menuLoading = ref(false)
const saveLoading = ref(false)
const pattern = ref('')

// ====== 工具函数：从原始 ID 列表中提取「叶子节点 ID」======
function extractLeafIds(nodes: Api.Setting.MenuTree[], rawIdSet: Set<number>): number[] {
  const leafIds: number[] = []

  function traverse(node: Api.Setting.MenuTree) {
    // 判断是否为叶子节点：没有 children 或 children 为空
    const isLeaf = !node.children || node.children.length === 0

    if (isLeaf) {
      if (rawIdSet.has(node.id)) {
        leafIds.push(node.id)
      }
    } else {
      // 非叶子节点：即使它在 rawIdSet 中，也不作为“权限节点”保留（仅用于 UI 分组）
      node.children!.forEach(traverse)
    }
  }

  nodes.forEach(traverse)
  return leafIds
}

// ====== 加载菜单树 + 角色已分配菜单 ======
async function getMenuTree() {
  menuLoading.value = true
  const [err, tree] = await to(menuButtonEnabledTreeApi())
  const [detailErr, menuIds] = await to(roleConfigDetailApi(id))
  menuLoading.value = false

  if (err || detailErr) return

  menuTree.value = tree

  // ✅ 关键：只保留叶子节点用于初始化 checkedKeys
  // 这样可以正确计算父节点的半选/全选状态
  checkedKeys.value = extractLeafIds(tree, new Set(menuIds))
}

getMenuTree()

// ====== 保存逻辑：直接提交当前 checkedKeys（含父子）======
async function handleSave() {
  saveLoading.value = true
  const menuIds = selectedTreeIds(menuTree.value, new Set(checkedKeys.value))
  const [err] = await to(
    roleConfigApi({
      id,
      menuIds,
    }),
  )

  saveLoading.value = false
  if (err) return
  window.$message.success('保存成功')
}
</script>

<style scoped></style>
