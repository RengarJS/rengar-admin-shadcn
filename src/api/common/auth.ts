import { baseHttp } from '@/api/request'
import { encryptRsaOaep } from '@/utils/crypto'

let cachedPublicKey: string | null = null
let pendingPublicKeyRequest: Promise<string> | null = null

export function authPublicKeyApi() {
  return baseHttp.request<Api.Auth.PublicKeyVO>({
    url: '/auth/public-key',
    method: 'post',
  })
}

export function clearCachedPublicKey() {
  cachedPublicKey = null
  pendingPublicKeyRequest = null
}

async function getCachedPublicKey(): Promise<string> {
  if (cachedPublicKey) {
    return cachedPublicKey
  }
  if (!pendingPublicKeyRequest) {
    pendingPublicKeyRequest = authPublicKeyApi()
      .then((res) => {
        cachedPublicKey = res.publicKey
        return res.publicKey
      })
      .finally(() => {
        pendingPublicKeyRequest = null
      })
  }
  return pendingPublicKeyRequest
}

export async function encryptPassword(plainText: string): Promise<string> {
  const publicKey = await getCachedPublicKey()
  return encryptRsaOaep(plainText, publicKey)
}

export async function withPublicKeyReset<T>(requestFn: () => Promise<T>): Promise<T> {
  try {
    return await requestFn()
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('密码解密失败')) {
      clearCachedPublicKey()
    }
    throw error
  }
}

export async function authLoginApi(data: Api.Auth.LoginDTO) {
  const password = await encryptPassword(data.password)
  return withPublicKeyReset(() =>
    baseHttp.request<Api.Auth.LoginVO>({
      url: '/auth/login',
      method: 'POST',
      data: {
        username: data.username,
        password,
        captchaToken: data.captchaToken,
      },
    }),
  )
}

export function authDetailApi() {
  return baseHttp.request<Api.Auth.DetailVO>({
    url: '/auth/detail',
    method: 'post',
  })
}

export function authLoginOutApi() {
  return baseHttp.request<boolean>({
    url: '/auth/logout',
    method: 'post',
  })
}

export async function authPasswordApi(data: Api.Auth.PasswordDTO) {
  const [oldPassword, newPassword] = await Promise.all([
    encryptPassword(data.oldPassword),
    encryptPassword(data.newPassword),
  ])
  return withPublicKeyReset(() =>
    baseHttp.request<boolean>({
      url: '/auth/password',
      method: 'post',
      data: {
        oldPassword,
        newPassword,
      },
    }),
  )
}
