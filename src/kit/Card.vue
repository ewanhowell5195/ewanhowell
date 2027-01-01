<script setup>
  import { computed } from "vue"
  import Link from "../components/Link.vue"

  const props = defineProps({ to: String, href: String, title: String, description: String, image: String, icon: String, contain: Boolean })

  const background = computed(() => props.image && { backgroundImage: `url("${props.image}")` })
</script>

<template>
  <component :is="to ? Link : href ? 'a' : 'div'" class="card ui-level-2" :class="{ linked: to || href }" v-bind="to ? { to } : href ? { href } : {}">
    <div v-if="image || $slots.image" class="image" :class="{ contain }">
      <slot name="image"><i :style="background"></i></slot>
      <div v-if="$slots.corner" class="corner"><slot name="corner"></slot></div>
    </div>
    <div class="body">
      <img v-if="icon" class="icon" :src="icon" alt="">
      <div class="top">
        <strong>{{ title }}</strong>
        <div v-if="$slots.detail" class="detail"><slot name="detail"></slot></div>
      </div>
      <p v-if="description">{{ description }}</p>
      <div v-if="$slots.default" class="foot"><slot></slot></div>
    </div>
  </component>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .card
    panel()
    display: flex
    flex-direction: column
    min-width: 0
    color: var(--ui-text)
    text-decoration: none

  .linked
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover
      background-color: var(--ui-grey-3)

      .image i
        scale: 1.04

    &:focus-visible
      focus-ring()

  .image
    position: relative
    flex: none
    aspect-ratio: 16 / 9
    overflow: hidden
    border-radius: var(--ui-radius-panel) var(--ui-radius-panel) 0 0
    background-color: var(--ui-grey-3)

    i
      position: absolute
      inset: 0
      background: center unquote("/") cover no-repeat
      transition: scale .25s

  .contain i
    background-size: contain

  .corner
    position: absolute
    top: var(--ui-space-2)
    right: var(--ui-space-2)
    display: flex
    gap: var(--ui-space-1)

  .body
    flex: 1
    display: flex
    flex-direction: column
    gap: var(--ui-space-1)
    min-width: 0
    padding: var(--ui-space-4)

  .top
    display: flex
    align-items: center
    justify-content: space-between
    gap: var(--ui-space-3)

  .icon
    position: relative
    width: 64px
    height: 64px
    margin-bottom: var(--ui-space-1)
    border-radius: var(--ui-radius)
    background-color: var(--ui-surface)
    object-fit: cover

  .image + .body > .icon
    width: 70px
    height: 70px
    margin: -47px 0 var(--ui-space-1) -3px
    border: 3px solid var(--ui-surface)
    border-radius: var(--ui-radius-panel)

  .detail
    display: flex
    align-items: center
    gap: var(--ui-space-1)
    flex: none
    color: var(--ui-text-muted)
    font: var(--ui-type-small)
    font-weight: 600

    :deep(svg)
      width: 16px
      height: 16px
      fill: currentColor

  strong
    font: var(--ui-type-subheading)
    overflow-wrap: anywhere

  p
    display: -webkit-box
    margin: 0
    overflow: hidden
    -webkit-box-orient: vertical
    -webkit-line-clamp: 3
    color: var(--ui-text-muted)
    font: var(--ui-type-small)

  .foot
    display: flex
    flex-wrap: wrap
    align-items: center
    gap: var(--ui-space-2)
    margin-top: auto
    padding-top: var(--ui-space-2)
    color: var(--ui-text-muted)
    font: var(--ui-type-small)
</style>
