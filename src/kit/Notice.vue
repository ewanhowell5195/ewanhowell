<script setup>
  import Icon from "../components/Icon.js"

  defineProps({ type: { type: String, default: "warning" }, title: String })

  const icons = { warning: "warning", danger: "error", success: "check", info: "info" }
</script>

<template>
  <div class="notice" :class="type">
    <Icon :name="icons[type]" />
    <div>
      <strong v-if="title">{{ title }}</strong>
      <p><slot></slot></p>
    </div>
  </div>
</template>

<style lang="stylus" scoped>
  .notice
    display: flex
    gap: var(--ui-space-3)
    padding: var(--ui-space-3) var(--ui-space-4)
    border-radius: var(--ui-radius-panel)

  .warning
    background-color: var(--ui-amber-tint)

    svg
      fill: var(--ui-amber-text)

  .danger
    background-color: var(--ui-red-tint)

    svg
      fill: var(--ui-red-text)

  .success
    background-color: var(--ui-accent-tint)

    svg
      fill: var(--ui-accent-text)

  .info
    background-color: var(--ui-blue-tint)

    svg
      fill: var(--ui-blue-text)

  svg
    flex: none
    width: 20px
    height: 20px
    margin-top: 1px

  strong
    display: block
    font: var(--ui-type-strong)

  p
    margin: 0
    font: var(--ui-type-small)
    color: var(--ui-text-soft)
</style>
