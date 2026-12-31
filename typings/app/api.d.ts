export {}

declare global {
  namespace Api {
    namespace Common {
      type EnableStatus = 0 | 1
      interface PageVO<T> {
        current: number
        size: number
        pages: number
        total: number
        records: T[]
      }
      interface PageDTO {
        current: number
        size: number
        [key: string]: any
      }
    }

    namespace Captcha {
      interface TrailPoint {
        x: number
        y: number
        t: number
      }

      interface GenerateVO {
        captchaId: string
        backgroundImage: string
        puzzleImage: string
        width: number
        height: number
        puzzleSize: number
        y: number
      }

      interface VerifyDTO {
        captchaId: string
        x: number
        duration?: number
        trail?: TrailPoint[]
      }

      interface VerifyVO {
        captchaToken: string
      }
    }

    namespace Auth {
      interface PublicKeyVO {
        publicKey: string
      }

      interface LoginDTO {
        username: string
        password: string
        captchaToken: string
      }

      interface LoginVO {
        token: string
      }

      interface DetailVO {
        username: string
        id: number
        codes: string[]
      }

      interface PasswordDTO {
        oldPassword: string
        newPassword: string
      }
    }

    namespace Setting {
      interface ApiItem {
        id: number
        name: string
        group: string
        method: string
        path: string
        status: Common.EnableStatus
      }

      interface Menu {
        id: number
        parentId: number
        code: string
        name: string
        type: 1 | 2
        status: Common.EnableStatus
        sort: number
      }

      interface MenuTree extends Menu {
        children?: MenuTree[]
      }
      interface Button {
        id: number
        parentId: number
        code: string
        name: string
        status: Common.EnableStatus
        sort: number
      }

      interface Role {
        id: number
        status: Common.EnableStatus
        name: string
      }

      interface RoleConfigDTO {
        id: number
        menuIds: number[]
      }

      interface RoleApiItem {
        method: string
        path: string
      }

      interface RoleApiConfigDTO {
        id: number
        apis: RoleApiItem[]
      }

      interface User {
        id: number
        username: string
        status: Common.EnableStatus
        roleIds: number[]
      }

      interface UserAddDTO {
        username: string
        password: string
        status: Common.EnableStatus
        roleIds: number[]
      }

      interface PasswordDTO {
        id: number
        newPassword: string
        confirmPassword: string
      }
    }
  }
}
