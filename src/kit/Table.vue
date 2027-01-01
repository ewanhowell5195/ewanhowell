<script setup>
  import { computed, useSlots } from "vue"
  import Icon from "../components/Icon.js"
  import Link from "../components/Link.vue"
  import IconTile from "./IconTile.vue"

  const props = defineProps({
    columns: Array,
    rows: Array,
    groups: Array,
    rowKey: Function,
    icon: Function,
    to: Function,
    linkIcon: { type: String, default: "arrow_forward" }
  })

  const slots = useSlots()

  const shown = computed(() => props.groups ?? [{ rows: props.rows }])
  const ends = computed(() => !!(slots.actions || props.to))

  const layout = computed(() => ({
    "--wide": [props.icon && "auto"].concat(props.columns.map((column, i) => column.width ?? (i ? "minmax(0, 1fr)" : "fit-content(40%)")), ends.value && "auto").filter(Boolean).join(" "),
    "--narrow": [props.icon && "auto", "minmax(0, 1fr)", ends.value && "auto"].filter(Boolean).join(" "),
    "--cell-column": props.icon ? 2 : 1,
    "--cells": props.columns.filter(column => !column.wideOnly).length
  }))
</script>

<template>
  <div class="table" :style="layout">
    <table>
      <thead>
        <tr>
          <th v-for="(column, i) in columns" :key="column.id" :class="{ first: icon && !i }">{{ column.label }}</th>
        </tr>
      </thead>
      <tbody v-for="group in shown" :key="group.name">
        <tr v-if="group.name" class="group-row"><th><h2 class="ui-subheading">{{ group.name }}</h2></th></tr>
        <tr v-for="(row, y) in group.rows" :key="rowKey?.(row) ?? y" class="row" :class="{ linked: to }">
          <td v-if="icon" class="icon"><IconTile :icon="icon(row)" /></td>
          <td v-for="(column, i) in columns" :key="column.id" class="cell" :class="{ main: !i, 'wide-only': column.wideOnly, empty: column.empty && !row[column.id] }">
            <component :is="to && !i ? Link : 'span'" :class="{ open: to && !i }" v-bind="to && !i ? { to: to(row) } : {}"><slot :name="column.id" :row="row">{{ row[column.id] || column.empty }}</slot></component>
          </td>
          <td v-if="ends" class="end"><slot name="actions" :row="row"><Icon :name="linkIcon" /></slot></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style lang="stylus" scoped>
  .table
    container: table / inline-size
    overflow: hidden
    border-radius: var(--ui-radius-panel)

  table, tbody, .group-row, .group-row th
    display: block

  thead
    display: none

  th, td
    padding: 0
    text-align: left

  h2
    margin: 0
    padding: var(--ui-space-6) var(--ui-space-5) var(--ui-space-3)

  tbody:first-of-type h2
    padding-top: var(--ui-space-4)

  .row
    position: relative
    display: grid
    grid-template-columns: var(--narrow)
    align-items: center
    gap: 2px var(--ui-space-4)
    padding: var(--ui-space-3) var(--ui-space-5)
    border-top: 1px solid var(--ui-line)

  tbody:first-of-type tr:first-child
    border-top: none

  .linked
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover, &:has(.open:focus-visible)
      background-color: var(--ui-field)

  .icon, .end
    grid-row: 1 / span var(--cells)

  .cell
    grid-column: var(--cell-column)
    min-width: 0
    overflow: hidden
    color: var(--ui-text-muted)
    font: var(--ui-type-small)
    text-overflow: ellipsis
    white-space: nowrap

  .main
    color: var(--ui-text)
    font: var(--ui-type-strong)

  .empty
    color: var(--ui-text-faint)

  .wide-only
    display: none

  .open
    display: block
    overflow: hidden
    outline: none
    color: inherit
    text-decoration: none
    text-overflow: ellipsis

    &::after
      content: ""
      position: absolute
      inset: 0

  .end
    grid-column: -2 / -1
    display: flex
    align-items: center
    justify-content: flex-end
    gap: var(--ui-space-1)

    > svg
      width: 18px
      height: 18px
      fill: var(--ui-text-faint)

    :deep(.icon-button), :deep(.button)
      position: relative
      z-index: 1

  @container table (min-width: 720px)
    table
      display: grid
      grid-template-columns: var(--wide)
      column-gap: var(--ui-space-6)

    thead, tbody, tr, .group-row, .row
      display: grid
      grid-column: 1 / -1
      grid-template-columns: subgrid

    thead tr
      padding: var(--ui-space-3) var(--ui-space-5)
      border-bottom: 1px solid var(--ui-line)
      color: var(--ui-text-faint)
      font: var(--ui-type-caption)

    .first
      grid-column: span 2

    .group-row th
      grid-column: 1 / -1

    .row
      gap: 0 var(--ui-space-6)

    .icon, .cell, .end
      grid-area: auto

    .icon
      margin-right: calc(var(--ui-space-2) * -1)

    .wide-only
      display: block
</style>
