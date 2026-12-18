export type TreeOption = Api.Setting.MenuTree

export function leafIds(node: TreeOption): number[] {
  return node.children?.length ? node.children.flatMap(leafIds) : [node.id]
}

export function selectedTreeIds(nodes: TreeOption[], selected: Set<number>): number[] {
  return nodes.flatMap((node) => {
    const ids = leafIds(node)
    if (!ids.some((id) => selected.has(id))) return []
    return [node.id, ...selectedTreeIds(node.children ?? [], selected)]
  })
}
