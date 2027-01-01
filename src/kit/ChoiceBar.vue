<script setup>
  import FluidTabs from "fluid-tabs-vue"
  import { tabModel } from "./options.js"

  const props = defineProps({ options: Array, label: String })

  const value = defineModel()

  const { items, active } = tabModel(() => props.options, value)
</script>

<template>
  <FluidTabs class="choice-bar" v-model="active" :tabs="items" tab-style="slide" :aria-label="label" />
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .choice-bar
    min-width: 0
    max-width: 100%

    :deep(.tab-bar)
      margin: 0
      padding: var(--ui-space-1)
      border-radius: var(--ui-radius)
      background: var(--ui-field)

    :deep(.tab-bar-button)
      height: 32px
      padding: 0 var(--ui-space-4)
      color: var(--ui-text-muted)
      font: var(--ui-type-body)
      font-weight: 500

      &:hover
        color: var(--ui-text)

      &:focus-visible
        focus-ring(-2px)
        border-radius: var(--ui-radius-inside)

    :deep(.tab-bar-button.active)
      color: transparent

    :deep(.tab-bar-button-reveal)
      color: var(--ui-on-accent)

    :deep(.tab-bar-active)
      border-radius: var(--ui-radius-inside)
      background: var(--ui-accent)
</style>
