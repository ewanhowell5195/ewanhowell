<script setup>
  import Icon from "../components/Icon.js"

  defineProps({ disabled: Boolean })

  const checked = defineModel({ type: Boolean })
</script>

<template>
  <label class="checkbox" :class="{ disabled }">
    <input type="checkbox" v-model="checked" :disabled="disabled">
    <i><Icon name="check" /></i>
    <span><slot></slot></span>
  </label>
</template>

<style lang="stylus" scoped>
  @import "./check.styl"

  i
    border-radius: var(--ui-radius-check)

  input:checked + i
    background-color: var(--ui-accent)

    svg
      opacity: 1

  svg
    width: 16px
    height: 16px
    fill: var(--ui-on-accent)
    opacity: 0
</style>
