<script setup>
  import { computed } from "vue"
  import Icon from "../components/Icon.js"

  const props = defineProps({ colour: String, name: String, count: Number, selected: { type: Boolean, default: undefined }, removable: Boolean, invalid: Boolean, add: Boolean })
  defineEmits(["remove"])

  const button = computed(() => props.add || props.selected !== undefined)
</script>

<template>
  <component :is="button ? 'button' : 'span'" class="chip" :class="{ invalid, add, selected, pickable: button && !add }" v-bind="button ? { type: 'button', 'aria-pressed': selected } : {}">
    <Icon v-if="add" name="add" />
    <i v-if="colour" :style="{ backgroundColor: colour }"></i>
    <span class="text"><slot>{{ name }}</slot></span>
    <small v-if="count !== undefined">{{ count }}</small>
    <button v-if="removable" type="button" class="remove" :aria-label="name ? `Remove ${name}` : 'Remove'" @click="$emit('remove')"><Icon name="close" /></button>
  </component>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .chip
    display: inline-flex
    align-items: center
    gap: var(--ui-space-2)
    max-width: 100%
    height: 32px
    padding: 0 var(--ui-space-3)
    border: 1px solid transparent
    border-radius: var(--ui-radius-small)
    background-color: var(--ui-button)
    color: var(--ui-text)
    font: var(--ui-type-small)
    font-weight: 500
    line-height: 1
    white-space: nowrap

  .pickable, .add
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed), border-color var(--ui-speed), color var(--ui-speed)

    &:focus-visible
      focus-ring()

  .pickable:hover
    background-color: var(--ui-button-hover)

  .selected
    &, &:hover
      background-color: var(--ui-accent)
      color: var(--ui-on-accent)

    &:hover
      background-color: var(--ui-accent-hover)

    small
      color: inherit
      opacity: .75

  .text
    min-width: 0
    overflow: hidden
    text-overflow: ellipsis

  small
    color: var(--ui-text-muted)
    font: var(--ui-type-caption)

  .invalid
    border-color: var(--ui-red-text)

  i
    flex: none
    width: 10px
    height: 10px
    border-radius: 50%

  svg
    flex: none
    width: 16px
    height: 16px
    fill: currentColor

  .remove
    inline-button()
    margin: 0 -6px 0 -2px
    padding: 2px

  .add
    gap: var(--ui-space-1)
    border: 1px dashed var(--ui-line-control)
    background: none
    color: var(--ui-text-muted)

    &:hover
      border-color: var(--ui-text-muted)
      color: var(--ui-text)
</style>
