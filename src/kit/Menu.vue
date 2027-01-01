<script setup>
  import { ref, computed } from "vue"
  import Icon from "../components/Icon.js"
  import Link from "../components/Link.vue"
  import Popover from "./Popover.vue"

  const props = defineProps({ items: Array, footer: { type: Array, default: () => [] }, searchable: Boolean, placeholder: { type: String, default: "Search..." }, empty: { type: String, default: "Nothing matched your search" }, fill: Boolean, right: Boolean })

  const list = ref()
  const query = ref("")

  const shown = computed(() => props.items.filter(item => item.label.toLowerCase().includes(query.value.toLowerCase().trim())))
  const groups = computed(() => [shown.value, props.footer].filter(group => group.length))

  const tagOf = item => item.to ? Link : item.href ? "a" : "button"

  function attributesOf(item) {
    if (item.to) return { to: item.to, role: "menuitem", "aria-current": item.checked || undefined }
    if (item.href) return { href: item.href, role: "menuitem" }
    if (item.checked === undefined) return { type: "button", role: "menuitem", disabled: item.disabled }
    return { type: "button", role: "menuitemcheckbox", "aria-checked": item.checked, disabled: item.disabled }
  }

  function choose(item, close) {
    if (!item.keepOpen) close()
    item.run?.()
  }

  function move(e, step) {
    if (!list.value) return
    e.preventDefault()
    const items = Array.from(list.value.querySelectorAll(".menu-item:not(:disabled)"))
    const current = items.indexOf(document.activeElement)
    items.at(current === -1 && step < 0 ? -1 : (current + step) % items.length)?.focus()
  }
</script>

<template>
  <Popover class="menu" :fill="fill" :right="right" @open="query = ''" @keydown.down="move($event, 1)" @keydown.up="move($event, -1)">
    <template #trigger="{ toggle, open }"><slot name="trigger" :toggle="toggle" :open="open"></slot></template>
    <template #default="{ close }">
      <div ref="list" role="menu">
        <label v-if="searchable" class="filter">
          <Icon name="search" />
          <input v-model="query" :placeholder="placeholder" spellcheck="false" autocomplete="off">
        </label>
        <div v-if="!shown.length" class="none">{{ empty }}</div>
        <div v-for="group in groups" :key="group === footer ? 'footer' : 'items'" class="options" :class="{ footer: group === footer }">
          <component :is="tagOf(item)" v-for="(item, i) in group" :key="item.id ?? i" class="menu-item" :class="{ danger: item.danger, checked: item.checked }" v-bind="attributesOf(item)" :title="item.title" @click="choose(item, close)">
            <slot name="start" :item="item"><Icon v-if="item.icon" :name="item.icon" /></slot>
            <span class="label">{{ item.label }}</span>
            <Icon v-if="item.checked" class="check" name="check" />
          </component>
        </div>
        <slot name="end"></slot>
      </div>
    </template>
  </Popover>
</template>

<style lang="stylus" scoped>
  @import "./menu.styl"

  .menu :deep(> .popover-panel)
    padding: 0

  .menu:not(.fill) :deep(> .popover-panel)
    width: max-content
    min-width: 180px

  .filter
    menu-filter()

  .none
    menu-empty()

  .options
    menu-options()
    max-height: unquote("clamp(160px, var(--popover-space) - 90px, 400px)")

    & + .footer, .none + &
      border-top: 1px solid var(--ui-line-strong)

  .menu-item
    menu-option()
    gap: var(--ui-space-3)
    border: none
    outline: none
    background: none
    text-decoration: none

    &:hover, &:focus-visible
      background-color: var(--ui-field)
      color: var(--ui-text)

    &:disabled
      opacity: .4
      pointer-events: none

    > svg
      flex: none
      width: 18px
      height: 18px
      fill: currentColor

  .checked
    color: var(--ui-text)

  .danger, .danger:hover, .danger:focus-visible
    color: var(--ui-red-text)

  .label
    flex: 1
    min-width: 0
    overflow: hidden
    text-overflow: ellipsis
    white-space: nowrap

  .menu-item > .check
    fill: var(--ui-accent-text)
</style>
