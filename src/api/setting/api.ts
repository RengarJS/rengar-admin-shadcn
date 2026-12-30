import { baseHttp } from '@/api/request'

export function apiPageListApi(data: Api.Common.PageDTO) {
  return baseHttp.request<Api.Common.PageVO<Api.Setting.ApiItem>>({
    url: '/api/list/page',
    method: 'post',
    data,
  })
}

export function apiEnabledListApi() {
  return baseHttp.request<Api.Setting.ApiItem[]>({
    url: '/api/list/enabled',
    method: 'post',
  })
}
