<script setup>
  defineProps({ value: Number, max: { type: Number, default: 100 }, label: String })
</script>

<template>
  <div class="progress" role="progressbar" :aria-label="label" aria-valuemin="0" :aria-valuemax="max" :aria-valuenow="value"><i :style="{ width: `${value / max * 100}%` }"></i></div>
</template>

<style lang="stylus" scoped>
  .progress
    height: 8px
    overflow: hidden
    border-radius: var(--ui-radius-round)
    background-color: var(--ui-button)

  i
    display: block
    height: 100%
    border-radius: inherit
    background-color: var(--ui-accent)
    transition: width var(--ui-speed)
</style>
