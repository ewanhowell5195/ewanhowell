<script setup>
  defineProps({ disabled: Boolean })

  const on = defineModel({ type: Boolean })
</script>

<template>
  <button type="button" role="switch" class="toggle" :class="{ on }" :aria-checked="on" :disabled="disabled" @click="on = !on"><i></i></button>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .toggle
    flex: none
    width: 46px
    height: 26px
    padding: 4px
    border: none
    border-radius: var(--ui-radius-round)
    background-color: var(--ui-button)
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover
      background-color: var(--ui-button-hover)

    &:focus-visible
      focus-ring()

    &:disabled
      opacity: .45
      pointer-events: none

    &.on
      background-color: var(--ui-accent)

      &:hover
        background-color: var(--ui-accent-hover)

      i
        background-color: var(--ui-on-accent)
        translate: 20px

  i
    display: block
    width: 18px
    height: 18px
    border-radius: 50%
    background-color: var(--ui-on-colour)
    transition: translate var(--ui-speed)
</style>
