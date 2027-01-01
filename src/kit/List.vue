<script setup>
  import { ref } from "vue"
  import Icon from "../components/Icon.js"
  import { moveItem, useReorder } from "../lib/reorder.js"

  const props = defineProps({
    item: { type: String, default: "item" },
    names: { type: Array, default: () => [] },
    invalid: { type: Array, default: () => [] },
    reorderable: Boolean,
    removable: Boolean,
    selectable: Boolean,
    grid: Boolean,
    flush: Boolean
  })

  const items = defineModel({ type: Array })
  const selected = defineModel("selected", { type: Number })

  const list = ref()

  const { placeOf, offset, start, move, drop, onKey, cancel, dragging, isHeld } = useReorder(list, { box: ".list-row", handle: ".handle", count: () => items.value.length, onMove })

  function onMove(from, to) {
    items.value = moveItem(items.value, from, to)
    if (props.selectable) selected.value = to
  }

  function handle(i) {
    return {
      onPointerdown: e => e.button || start(e, i),
      onPointermove: move,
      onPointerup: drop,
      onPointercancel: cancel,
      onKeydown: e => onKey(e, i)
    }
  }

  function press(e, i) {
    if (!e.button) selected.value = i
  }

  function onClick(e, i) {
    if (!e.detail) selected.value = i
  }

  const nameOf = i => props.names[i] ?? props.item
  const describeMove = i => `${nameOf(i)}, ${i + 1} of ${items.value.length}. Use the arrow keys to change its order.`
</script>

<template>
  <div ref="list" class="list" :class="{ dragging, tiles: grid }">
    <div v-for="(entry, i) in items" :key="i" class="list-row" :class="{ held: isHeld(i), active: selectable && i === selected, invalid: invalid[i] }" :style="offset(i)">
      <button v-if="selectable" type="button" class="pick" :class="{ handle: reorderable }" :aria-pressed="i === selected" :aria-label="reorderable ? describeMove(i) : nameOf(i)" v-bind="reorderable && handle(i)" @pointerdown="press($event, i)" @click="onClick($event, i)">
        <slot :entry="entry" :index="i" :place="placeOf(i)"></slot>
        <i v-if="reorderable && items.length > 1"></i>
      </button>
      <template v-else>
        <button v-if="reorderable" type="button" class="grip handle" :disabled="items.length < 2" :title="`Drag to reorder this ${item}`" :aria-label="describeMove(i)" v-bind="handle(i)">
          <i></i>
          <span>{{ placeOf(i) + 1 }}</span>
        </button>
        <div class="body" :class="{ flush }"><slot :entry="entry" :index="i" :place="placeOf(i)"></slot></div>
      </template>
      <button v-if="removable" type="button" class="remove" :title="`Remove ${nameOf(i)}`" :aria-label="`Remove ${nameOf(i)}`" @click="items = items.toSpliced(i, 1)"><Icon name="close" /></button>
    </div>
    <slot name="end"></slot>
  </div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .list
    position: relative
    display: flex
    flex-direction: column
    gap: var(--ui-space-1)

  .tiles
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(unquote("min(100%, 200px)"), 1fr))
    gap: var(--ui-space-2)

  .list-row
    display: flex
    align-items: stretch
    min-width: 0
    min-height: var(--ui-control)
    border-radius: var(--ui-radius)
    outline: 1px solid transparent
    outline-offset: -1px
    background-color: var(--ui-field)

  .active
    outline-color: var(--ui-accent)
    background-color: var(--ui-accent-tint)

  .invalid
    outline-color: var(--ui-red-text)

  .held
    position: relative
    z-index: 1
    box-shadow: var(--ui-shadow-raised)

  .dragging .list-row:not(.held)
    transition: transform .15s

  .body
    flex: 1
    display: flex
    align-items: center
    min-width: 0
    padding: 0 var(--ui-space-3)

    &.flush
      align-items: stretch
      padding: 0

  button
    border: none
    background: none
    cursor: pointer
    user-select: none

    &:hover
      background-color: var(--ui-button-hover)

    &:focus-visible
      focus-ring(-2px)

    &:first-child
      border-top-left-radius: var(--ui-radius)
      border-bottom-left-radius: var(--ui-radius)

    &:last-child
      border-top-right-radius: var(--ui-radius)
      border-bottom-right-radius: var(--ui-radius)

  .handle
    touch-action: none

  .pick
    flex: 1
    display: flex
    align-items: center
    gap: var(--ui-space-3)
    min-width: 0
    min-height: 56px
    padding: var(--ui-space-2) var(--ui-space-3)
    color: var(--ui-text)
    font: var(--ui-type-body)
    text-align: left

  .active .pick:hover
    background: none

  .grip
    flex: none
    display: flex
    align-items: center
    gap: var(--ui-space-2)
    padding: 0 var(--ui-space-2) 0 var(--ui-space-3)
    color: var(--ui-text-muted)
    font: var(--ui-type-small)
    font-weight: 600
    cursor: grab

    &:hover
      color: var(--ui-text)

    &:disabled
      pointer-events: none

      i
        visibility: hidden

    span
      min-width: 1.2em
      text-align: center

  .held .handle
    cursor: grabbing

  i
    flex: none
    width: 10px
    height: 18px
    margin-left: auto
    background: radial-gradient(circle, var(--ui-text-muted) 1.5px, transparent 2px) 0 0 unquote("/") 5px 6px

  .remove
    flex: none
    display: flex
    align-items: center
    padding: 0 var(--ui-space-3)
    color: var(--ui-text-muted)

    &:hover
      color: var(--ui-text)

    svg
      width: 16px
      height: 16px
      fill: currentColor
</style>
