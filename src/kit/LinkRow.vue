<script setup>
  import Icon from "../components/Icon.js"
  import Link from "../components/Link.vue"
  import IconTile from "./IconTile.vue"

  defineProps({ to: String, href: String, title: String, subtitle: String, description: String, detail: String, icon: String, linkIcon: { type: String, default: "arrow_forward" }, card: Boolean })
</script>

<template>
  <component :is="to ? Link : 'a'" class="link-row" :class="{ card, 'ui-level-2': card }" v-bind="to ? { to } : { href }">
    <slot name="start"><IconTile v-if="icon" :icon="icon" /></slot>
    <span class="text">
      <span class="names">
        <strong>{{ title }}</strong>
        <span v-if="subtitle" class="subtitle">{{ subtitle }}</span>
      </span>
      <small v-if="description">{{ description }}</small>
    </span>
    <slot name="end"></slot>
    <span v-if="detail" class="detail">{{ detail }}</span>
    <Icon class="arrow" :name="linkIcon" />
  </component>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .link-row
    container: link-row / inline-size
    display: flex
    align-items: center
    gap: var(--ui-space-4)
    padding: var(--ui-space-3) var(--ui-space-5)
    color: var(--ui-text)
    text-decoration: none
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover
      background-color: var(--ui-field)

      .arrow
        fill: var(--ui-text)

    &:focus-visible
      focus-ring(-2px)

  .link-row:not(.card)
    & + .link-row
      border-top: 1px solid var(--ui-line)

    &:first-child
      border-top-left-radius: var(--ui-radius-panel)
      border-top-right-radius: var(--ui-radius-panel)

    &:last-child
      border-bottom-left-radius: var(--ui-radius-panel)
      border-bottom-right-radius: var(--ui-radius-panel)

  .card
    min-height: 68px
    padding: var(--ui-space-3) var(--ui-space-4)
    panel()

    strong
      display: -webkit-box
      overflow: hidden
      -webkit-box-orient: vertical
      -webkit-line-clamp: 2

  .text
    flex: 1
    min-width: 0

  .names
    display: flex
    align-items: baseline
    gap: var(--ui-space-2)

  strong
    min-width: 0
    font: var(--ui-type-strong)
    overflow-wrap: anywhere

  .subtitle
    flex: 1
    min-width: 40px
    overflow: hidden
    color: var(--ui-text-faint)
    font: var(--ui-type-small)
    text-overflow: ellipsis
    white-space: nowrap

  small
    display: block
    margin-top: 2px
    color: var(--ui-text-muted)
    font: var(--ui-type-small)

  .detail
    flex: none
    color: var(--ui-text-muted)
    font: var(--ui-type-small)

  .arrow
    flex: none
    width: 18px
    height: 18px
    fill: var(--ui-text-faint)
    transition: fill var(--ui-speed)

  @container link-row (max-width: 520px)
    .detail
      display: none
</style>
