<script setup>
  import Icon from "../components/Icon.js"
  import Link from "../components/Link.vue"
  import Spinner from "./Spinner.vue"

  defineProps({ to: String, href: String, icon: String, secondary: Boolean, white: Boolean, dashed: Boolean, danger: Boolean, small: Boolean, submit: Boolean, disabled: Boolean, loading: Boolean })
</script>

<template>
  <component :is="to ? Link : href ? 'a' : 'button'" class="button" :class="{ secondary, white, dashed, danger, small, loading }" v-bind="to ? { to } : href ? { href } : { type: submit ? 'submit' : 'button', disabled: disabled || loading }" :aria-busy="loading || undefined">
    <Icon v-if="icon" :name="icon" />
    <span><slot></slot></span>
    <Spinner v-if="loading" class="busy" />
  </component>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .button
    position: relative
    display: inline-flex
    align-items: center
    justify-content: center
    gap: var(--ui-space-2)
    height: var(--ui-control)
    padding: 0 18px
    border: none
    border-radius: var(--ui-radius)
    background-color: var(--ui-accent)
    color: var(--ui-on-accent)
    font: var(--ui-type-strong)
    white-space: nowrap
    text-decoration: none
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed), color var(--ui-speed)

    &:hover
      background-color: var(--ui-accent-hover)

    &:active
      background-color: var(--ui-accent-active)

    &:focus-visible
      focus-ring()

    &:disabled
      opacity: .45
      pointer-events: none

    svg
      width: 20px
      height: 20px
      margin-left: -4px
      fill: currentColor

  .small
    height: var(--ui-control-small)
    padding: 0 14px
    font-size: 14px

    svg
      width: 18px
      height: 18px

  .secondary
    background-color: var(--ui-button)
    color: var(--ui-text)

    &:hover
      background-color: var(--ui-button-hover)

    &:active
      background-color: var(--ui-button-active)

  .white
    background-color: var(--ui-white)
    color: var(--ui-on-white)

    &:hover
      background-color: var(--ui-white-hover)

  .danger
    background-color: var(--ui-red)
    color: var(--ui-on-colour)

    &:hover
      background-color: var(--ui-red-hover)

    &:active
      background-color: var(--ui-red-active)

    &.secondary:not(:hover, :active)
      background-color: var(--ui-button)
      color: var(--ui-red-text)

  .dashed
    border: 2px dashed var(--ui-line-control)
    background: none
    color: var(--ui-text-muted)

    &:hover, &:active
      border-color: var(--ui-text-muted)
      background: none
      color: var(--ui-text)

  .loading
    &:disabled
      opacity: 1

    & > :not(.busy)
      visibility: hidden

  .busy
    position: absolute
    inset: 0
    margin: auto
</style>
