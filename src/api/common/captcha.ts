import { baseHttp } from '@/api/request'

export function generateCaptchaApi() {
  return baseHttp.request<Api.Captcha.GenerateVO>({
    url: '/captcha/generate',
    method: 'POST',
  })
}

export function verifyCaptchaApi(data: Api.Captcha.VerifyDTO) {
  return baseHttp.request<Api.Captcha.VerifyVO>({
    url: '/captcha/verify',
    method: 'POST',
    data,
  })
}
