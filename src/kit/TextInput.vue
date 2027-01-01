<script setup>
  import { ref } from "vue"
  import Icon from "../components/Icon.js"
  import Field from "./Field.vue"

  defineOptions({ inheritAttrs: false })
  defineProps({ label: String, help: String, error: String, invalid: Boolean, icon: String, clearable: Boolean, disabled: Boolean })

  const value = defineModel({ type: String })

  const input = ref()

  function clear() {
    value.value = ""
    input.value.focus()
  }
</script>

<template>
  <Field :label="label" :help="help" :error="error">
    <template #default="{ id }">
      <span class="control" :class="{ invalid: invalid || error, disabled }">
        <Icon v-if="icon" :name="icon" />
        <slot name="before"></slot>
        <input :id="id" ref="input" v-model="value" spellcheck="false" autocomplete="off" v-bind="$attrs" :disabled="disabled" :aria-invalid="!!(invalid || error) || undefined">
        <button v-if="clearable && value" type="button" class="clear" title="Clear" aria-label="Clear" @click="clear"><Icon name="close" /></button>
      </span>
    </template>
    <template v-if="$slots.help" #help><slot name="help"></slot></template>
  </Field>
</template>

<style lang="stylus" scoped>
  @import "./control.styl"
  @import "./shared.styl"

  .control
    position: relative
    cursor: text

  input
    bare-input()
    flex: 1
    min-width: 0
    height: calc(var(--ui-control) - 2px)

  .clear
    inline-button()
    flex: none
    margin-right: -6px
    padding: var(--ui-space-1)

    svg
      fill: currentColor
</style>
