<script setup>
  import Icon from "../components/Icon.js"
  import Link from "../components/Link.vue"

  defineProps({ icon: String, label: String, to: String, href: String, ghost: Boolean, danger: Boolean, small: Boolean, dashed: Boolean, disabled: Boolean })
</script>

<template>
  <component :is="to ? Link : href ? 'a' : 'button'" class="icon-button" :class="{ ghost, danger, small, dashed }" v-bind="to ? { to } : href ? { href } : { type: 'button', disabled }" :aria-label="label" :title="label">
    <Icon :name="icon" />
  </component>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .icon-button
    display: inline-flex
    align-items: center
    justify-content: center
    flex: none
    width: var(--ui-control)
    height: var(--ui-control)
    padding: 0
    border: none
    border-radius: var(--ui-radius)
    background-color: var(--ui-button)
    color: var(--ui-text)
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed), color var(--ui-speed)

    &:hover
      background-color: var(--ui-button-hover)

    &:active
      background-color: var(--ui-button-active)

    &:focus-visible
      focus-ring()

    &:disabled
      opacity: .45
      pointer-events: none

    svg
      width: 20px
      height: 20px
      fill: currentColor

  .danger
    &:hover
      background-color: var(--ui-red-hover)
      color: var(--ui-on-colour)

    &:active
      background-color: var(--ui-red-active)

  .ghost, .dashed
    &:not(:hover)
      background: none

  .dashed
    border: 2px dashed var(--ui-line-control)

    &:hover, &:active
      border-color: var(--ui-text-muted)
      background: none

  .small
    width: var(--ui-control-small)
    height: var(--ui-control-small)

    svg
      width: 18px
      height: 18px
</style>
