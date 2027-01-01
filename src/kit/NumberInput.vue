<script setup>
  import { ref, watch } from "vue"
  import Field from "./Field.vue"

  defineOptions({ inheritAttrs: false })
  const props = defineProps({ label: String, help: String, error: String, invalid: Boolean, prefix: String, unit: String, min: Number, max: Number, integer: Boolean, disabled: Boolean })

  const value = defineModel({ type: Number })

  const text = ref(String(value.value))

  function onInput() {
    const number = Number(text.value)
    if ((props.integer ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/).test(text.value) && !(number < props.min || number > props.max)) value.value = number
  }

  function restore() {
    text.value = String(value.value)
  }

  watch(value, number => {
    if (Number(text.value) !== number || !text.value) restore()
  })
</script>

<template>
  <Field :label="label" :help="help" :error="error" v-slot="{ id }">
    <span class="control" :class="{ invalid: invalid || error, disabled }">
      <span v-if="prefix" class="unit">{{ prefix }}</span>
      <input :id="id" v-model="text" v-bind="$attrs" inputmode="numeric" autocomplete="off" :disabled="disabled" :aria-invalid="!!(invalid || error) || undefined" @input="onInput" @blur="restore">
      <span v-if="unit" class="unit">{{ unit }}</span>
    </span>
  </Field>
</template>

<style lang="stylus" scoped>
  @import "./control.styl"
  @import "./shared.styl"

  .control
    cursor: text

  input
    bare-input()
    flex: 1
    width: 100%
    min-width: 0
    height: calc(var(--ui-control) - 2px)

  .unit
    flex: none
    color: var(--ui-text-muted)
    user-select: none
</style>
