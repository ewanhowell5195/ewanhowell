<script setup>
  defineProps({ padded: Boolean })
</script>

<template>
  <div class="panel ui-level-2" :class="{ padded }"><slot></slot></div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .panel
    panel()

  .padded
    padding: var(--ui-space-5)
</style>
