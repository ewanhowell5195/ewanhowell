<script setup>
  import FluidTabs from "fluid-tabs-vue"
  import { tabModel } from "./options.js"

  const props = defineProps({ tabs: Array })

  const value = defineModel()

  const { items, active } = tabModel(() => props.tabs, value)
</script>

<template>
  <FluidTabs class="tabs" v-model="active" :tabs="items" />
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .tabs
    min-width: 0
    width: 100%

    :deep(.tab-bar)
      gap: var(--ui-space-6)
      margin: 0
      box-shadow: inset 0 -1px 0 var(--ui-line-strong)

    :deep(.tab-bar-button)
      padding: 8px 0 11px
      color: var(--ui-text-muted)
      font: var(--ui-type-strong)

      &:hover
        color: var(--ui-text)

      &:focus-visible
        focus-ring(-2px)

    :deep(.tab-bar-button.active)
      color: var(--ui-text)

    :deep(.tab-bar-active)
      border-bottom: 3px solid var(--ui-accent-text)
</style>
