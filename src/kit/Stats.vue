<script setup>
  defineProps({ items: Array, plain: Boolean })
</script>

<template>
  <dl class="stats" :class="{ plain, 'ui-level-2': !plain }">
    <div v-for="item in items" :key="item.label">
      <dt>{{ item.label }}</dt>
      <dd>{{ item.value }}</dd>
    </div>
  </dl>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .stats
    display: flex
    flex-wrap: wrap
    margin: 0

    &:not(.plain)
      panel()
      overflow: hidden

      > div
        flex: 1 1 150px
        padding: var(--ui-space-4) var(--ui-space-5)
        box-shadow: 1px 0 0 var(--ui-line), 0 1px 0 var(--ui-line)

  .plain
    gap: var(--ui-space-3) var(--ui-space-8)

  div
    display: flex
    flex-direction: column-reverse
    justify-content: flex-end

  dt
    color: var(--ui-text-muted)
    font: var(--ui-type-small)

  dd
    margin: 0
    font: var(--ui-type-heading)

  .plain dd
    font: var(--ui-type-title)
    letter-spacing: var(--ui-tracking-heading)
</style>
