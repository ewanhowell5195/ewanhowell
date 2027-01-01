<script setup>
  import { useDevFonts } from "./fonts.js"

  useDevFonts()
</script>

<template>
  <header>
    <img src="/assets/images/logo/logo.webp" alt="">
    <strong>UI kit</strong>
    <nav><slot name="nav"></slot></nav>
  </header>
  <slot></slot>
</template>

<style lang="stylus" scoped>
  header
    position: sticky
    top: 0
    z-index: 30
    display: flex
    align-items: center
    gap: var(--ui-space-4)
    height: 64px
    padding: 0 var(--ui-space-7)
    border-bottom: 1px solid var(--ui-line)
    background-color: var(--ui-grey-1)

  img
    flex: none
    width: 36px
    height: 36px

  strong
    font: var(--ui-type-subheading)
    white-space: nowrap

  nav
    display: flex
    gap: var(--ui-space-1)
    min-width: 0
    overflow-x: auto
    scrollbar-width: none

    :slotted(a)
      padding: var(--ui-space-2) var(--ui-space-3)
      border-radius: var(--ui-radius)
      color: var(--ui-text-muted)
      font: var(--ui-type-small)
      font-weight: 500
      text-decoration: none
      white-space: nowrap
      user-select: none

      &:hover
        background-color: var(--ui-field)
        color: var(--ui-text)

  @media (max-width: 760px)
    header
      padding: 0 var(--ui-space-4)

    strong
      display: none
</style>
