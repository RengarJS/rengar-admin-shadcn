<template>
  <Field
    :data-invalid="Boolean(error)"
    class="gap-2"
    @focusout="validate"
    @input="validateIfInvalid"
    @change="validateIfInvalid"
  >
    <FieldLabel v-if="label">{{ label }}</FieldLabel>
    <FieldContent class="min-w-0">
      <div class="w-full"><slot /></div>
      <FieldError v-if="error">{{ error }}</FieldError>
    </FieldContent>
  </Field>
</template>

<script setup lang="ts">
import { Field, FieldContent, FieldError, FieldLabel } from '@/components/ui/field'
import { formContextKey } from '@/components/AppForm/types'
const props = defineProps<{ label?: string; path?: string }>()
const form = inject(formContextKey)
const error = computed(() => (props.path ? form?.errors[props.path] : undefined))
const unregister = props.path ? form?.register(props.path) : undefined
onUnmounted(() => unregister?.())
function validate() {
  if (props.path) form?.validateField(props.path)
}
function validateIfInvalid() {
  if (error.value) nextTick(validate)
}
</script>
