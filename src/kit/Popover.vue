<script setup>
  import { ref, nextTick } from "vue"
  import { onClickOutside } from "../lib/outside.js"
  import { closeOnEscape } from "../lib/popout.js"

  defineProps({ fill: Boolean, right: Boolean })
  const emit = defineEmits(["open"])

  const container = ref()
  const panel = ref()
  const open = ref(false)
  const upwards = ref(false)
  const shift = ref(0)
  const space = ref(0)

  async function toggle() {
    open.value = !open.value
    if (!open.value) return
    upwards.value = false
    shift.value = 0
    space.value = Infinity
    await nextTick()
    const { left, right, top, bottom, height } = panel.value.getBoundingClientRect()
    const above = container.value.getBoundingClientRect().top - 16
    const below = innerHeight - top - 8
    upwards.value = bottom > innerHeight - 8 && above > height
    space.value = upwards.value ? above : below
    shift.value = left < 12 ? 12 - left : Math.min(0, document.documentElement.clientWidth - 12 - right)
    panel.value.querySelector("input")?.focus({ preventScroll: true })
    emit("open")
  }

  function close() {
    open.value = false
    container.value.querySelector("button")?.focus({ preventScroll: true })
  }

  const onEscape = closeOnEscape(open, close)

  onClickOutside(container, () => open.value = false)
</script>

<template>
  <div ref="container" class="popover" :class="{ fill }" @keydown.esc="onEscape">
    <slot name="trigger" :toggle="toggle" :open="open"></slot>
    <div v-if="open" ref="panel" class="popover-panel ui-level-3" :class="{ upwards, right }" :style="{ translate: `${shift}px`, '--popover-space': space === Infinity ? '100vh' : `${space}px` }"><slot :close="close"></slot></div>
  </div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  .popover
    position: relative
    display: inline-flex

  .fill
    display: block

  .popover-panel
    position: absolute
    top: calc(100% + var(--ui-space-2))
    left: 0
    z-index: 20
    display: flex
    flex-direction: column
    gap: var(--ui-space-2)
    width: 300px
    max-width: calc(100vw - 48px)
    padding: var(--ui-space-3)
    raised()
    border-radius: var(--ui-radius-panel)
    color: var(--ui-text)
    font: var(--ui-type-body)
    cursor: default

  .right
    left: auto
    right: 0

  .fill > .popover-panel
    right: 0
    width: auto

  .upwards
    top: auto
    bottom: calc(100% + var(--ui-space-2))
</style>
