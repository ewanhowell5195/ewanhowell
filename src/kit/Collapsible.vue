<script setup>
  import { ref, watch } from "vue"
  import Icon from "../components/Icon.js"

  const props = defineProps({ title: String, detail: String, expanded: Boolean, keep: Boolean })

  const open = ref(props.expanded)

  watch(() => props.expanded, expanded => open.value = expanded)
</script>

<template>
  <div class="collapsible ui-level-2">
    <button type="button" :class="{ open }" :aria-expanded="open" @click="open = !open">
      <slot name="icon"></slot>
      <strong>{{ title }}</strong>
      <span v-if="detail">{{ detail }}</span>
      <Icon name="expand_more" />
    </button>
    <div v-if="open || keep" v-show="open" class="body"><slot></slot></div>
  </div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .collapsible
    panel()

  button
    display: flex
    align-items: center
    gap: var(--ui-space-3)
    width: 100%
    min-height: 56px
    padding: var(--ui-space-2) var(--ui-space-5)
    border: none
    background: none
    color: var(--ui-text)
    font: var(--ui-type-body)
    text-align: left
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover
      background-color: var(--ui-field)

    &:focus-visible
      focus-ring(-2px)

    > svg
      flex: none
      width: 18px
      height: 18px
      fill: var(--ui-text-muted)
      transition: transform var(--ui-speed)

    &.open > svg
      transform: rotate(180deg)

  strong
    flex: 1
    min-width: 0
    font: var(--ui-type-strong)
    overflow-wrap: anywhere

  span
    flex: none
    color: var(--ui-text-muted)
    font: var(--ui-type-small)

  .body
    border-top: 1px solid var(--ui-line)
</style>
