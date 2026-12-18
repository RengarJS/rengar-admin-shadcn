<template>
  <form class="space-y-4" novalidate @submit.prevent>
    <slot />
  </form>
</template>

<script setup lang="ts">
import { formContextKey, type FormRules } from './types'

const props = defineProps<{ model: Record<string, any>; rules: FormRules }>()
const errors = reactive<Record<string, string>>({})
const fields = new Set<string>()

function register(path: string) {
  fields.add(path)
  return () => {
    fields.delete(path)
    delete errors[path]
  }
}

function validateField(path: string) {
  const rules = props.rules[path]
  delete errors[path]
  if (!rules) return
  const value = props.model[path]
  for (const rule of Array.isArray(rules) ? rules : [rules]) {
    const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)
    const invalidType =
      rule.type === 'number'
        ? typeof value !== 'number' || !Number.isFinite(value)
        : rule.type === 'array' && !Array.isArray(value)
    const result = rule.validator?.(rule, value)
    if (result instanceof Error) {
      errors[path] = result.message
      break
    }
    if ((rule.required && empty) || (!empty && invalidType) || result === false) {
      errors[path] = rule.message ?? '请输入有效值'
      break
    }
  }
}

async function validate() {
  fields.forEach(validateField)
  if (Object.keys(errors).length) throw new Error('表单验证失败')
}

provide(formContextKey, { errors, register, validateField })
defineExpose({ validate })
</script>
