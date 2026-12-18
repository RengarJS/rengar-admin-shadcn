import type { VNodeChild } from 'vue'
export interface DataTableColumn<T> {
  title: string
  key: string
  width?: number
  fixed?: 'right'
  render?: (row: T) => VNodeChild
}
export type DataTableColumns<T> = DataTableColumn<T>[]
export interface TablePagination {
  page: number
  pageSize: number
  itemCount: number
  onChange: (page: number) => void
}
