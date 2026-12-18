<template>
  <div>
    <div
      class="rounded-md border overflow-hidden"
      :style="{ '--table-min-width': scrollX ? scrollX + 'px' : undefined }"
    >
      <Table :class="scrollX ? 'min-w-[var(--table-min-width)]' : undefined">
        <TableHeader>
          <TableRow>
            <TableHead
              v-for="column in columns"
              :key="column.key"
              :style="columnStyle(column)"
              :class="{ 'sticky right-0 z-10 bg-muted': column.fixed === 'right' }"
              >{{ column.title }}</TableHead
            >
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(row, index) in data" :key="row.id ?? index">
            <TableCell
              v-for="column in columns"
              :key="column.key"
              :style="columnStyle(column)"
              :class="{ 'sticky right-0 bg-card': column.fixed === 'right' }"
            >
              <RenderCell v-if="column.render" :render="column.render" :row="row" />
              <template v-else>{{ row[column.key] }}</template>
            </TableCell>
          </TableRow>
          <TableRow v-if="loading || !data.length">
            <TableCell :colspan="columns.length" class="h-24 text-center text-muted-foreground">{{
              loading ? '加载中...' : '暂无数据'
            }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
    <div v-if="pagination" class="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span class="text-muted-foreground">共 {{ pagination.itemCount }} 条</span>
      <Pagination
        :page="pagination.page"
        :items-per-page="pagination.pageSize"
        :total="pagination.itemCount"
        :sibling-count="1"
        show-edges
        @update:page="pagination.onChange"
      >
        <PaginationContent v-slot="{ items }">
          <PaginationPrevious />
          <template v-for="(item, index) in items" :key="index">
            <PaginationItem
              v-if="item.type === 'page'"
              :value="item.value"
              :is-active="item.value === pagination.page"
              >{{ item.value }}</PaginationItem
            >
            <PaginationEllipsis v-else :index="index" />
          </template>
          <PaginationNext />
        </PaginationContent>
      </Pagination>
    </div>
  </div>
</template>
<script setup lang="ts" generic="T extends Record<string, any>">
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import type { DataTableColumn, DataTableColumns, TablePagination } from './types'
defineProps<{
  columns: DataTableColumns<T>
  data: T[]
  loading?: boolean
  pagination?: TablePagination
  scrollX?: number
}>()
const RenderCell = defineComponent({
  props: {
    render: { type: Function, required: true },
    row: { type: Object, required: true },
  },
  setup(props) {
    return () => props.render(props.row)
  },
})
function columnStyle(column: DataTableColumn<T>) {
  return column.width ? { width: column.width + 'px', minWidth: column.width + 'px' } : undefined
}
</script>
