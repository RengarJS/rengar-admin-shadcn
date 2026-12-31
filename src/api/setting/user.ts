import { encryptPassword, withPublicKeyReset } from '@/api/common/auth'
import { baseHttp } from '@/api/request'

export function userPageListApi(data: Api.Common.PageDTO) {
  return baseHttp.request<Api.Common.PageVO<Api.Setting.User>>({
    url: '/user/list/page',
    method: 'post',
    data,
  })
}

export async function userAddApi(data: Api.Setting.UserAddDTO) {
  const password = await encryptPassword(data.password)
  return withPublicKeyReset(() =>
    baseHttp.request<boolean>({
      url: '/user/add',
      method: 'post',
      data: {
        username: data.username,
        password,
        status: data.status,
        roleIds: data.roleIds,
      },
    }),
  )
}

export function userEditApi(data: Api.Setting.User) {
  return baseHttp.request<boolean>({
    url: '/user/edit',
    method: 'post',
    data,
  })
}

export function userDetailApi(id: number) {
  return baseHttp.request<Api.Setting.User>({
    url: '/user/detail',
    method: 'post',
    data: { id },
  })
}

export function userDeleteApi(id: number) {
  return baseHttp.request<boolean>({
    url: '/user/delete',
    method: 'post',
    data: { id },
  })
}

export async function userPasswordApi(data: Api.Setting.PasswordDTO) {
  const [newPassword, confirmPassword] = await Promise.all([
    encryptPassword(data.newPassword),
    encryptPassword(data.confirmPassword),
  ])
  return withPublicKeyReset(() =>
    baseHttp.request<boolean>({
      url: '/user/password',
      method: 'post',
      data: {
        id: data.id,
        newPassword,
        confirmPassword,
      },
    }),
  )
}
