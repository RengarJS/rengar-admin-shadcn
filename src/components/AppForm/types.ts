import type { InjectionKey } from 'vue'

export interface FormRule {
  required?: boolean
  type?: 'number' | 'array'
  message?: string
  trigger?: string | string[]
  validator?: (rule: FormRule, value: any) => boolean | Error
}

export type FormRules = Record<string, FormRule | FormRule[]>
export interface FormInst {
  validate: () => Promise<void>
}

export const formContextKey: InjectionKey<{
  errors: Record<string, string>
  register: (path: string) => () => void
  validateField: (path: string) => void
}> = Symbol('app-form')
