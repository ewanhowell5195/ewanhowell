<script setup>
  import { ref } from "vue"
  import Icon from "../components/Icon.js"

  defineProps({ title: { type: String, default: "Choose a file" }, description: { type: String, default: "Or drop one here" }, icon: { type: String, default: "upload" }, accept: String, multiple: Boolean, disabled: Boolean })
  const emit = defineEmits(["pick"])

  const input = ref()
  const hovering = ref(false)

  function pick(files) {
    if (files.length) emit("pick", Array.from(files))
  }

  function onDrop(e) {
    hovering.value = false
    pick(e.dataTransfer.files)
  }

  function onChoose(e) {
    pick(e.target.files)
    e.target.value = ""
  }
</script>

<template>
  <div class="file-picker">
    <button type="button" :class="{ hovering }" :disabled="disabled" @click="input.click()" @dragover.prevent="hovering = true" @dragleave="hovering = false" @drop.prevent="onDrop">
      <Icon :name="icon" />
      <strong>{{ title }}</strong>
      <small>{{ description }}</small>
    </button>
    <input ref="input" type="file" :accept="accept" :multiple="multiple" hidden @change="onChoose">
  </div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  button
    display: flex
    flex-direction: column
    align-items: center
    gap: var(--ui-space-1)
    width: 100%
    padding: var(--ui-space-7) var(--ui-space-5)
    border: 2px dashed var(--ui-line-control)
    border-radius: var(--ui-radius)
    background-color: var(--ui-field)
    color: var(--ui-text)
    cursor: pointer
    user-select: none
    transition: border-color var(--ui-speed), background-color var(--ui-speed)

    &:hover, &.hovering
      border-color: var(--ui-accent)
      background-color: var(--ui-accent-tint)

    &:focus-visible
      focus-ring()

    &:disabled
      opacity: .6
      pointer-events: none

    > *
      pointer-events: none

  svg
    width: 32px
    height: 32px
    margin-bottom: var(--ui-space-1)
    fill: var(--ui-text-muted)

  strong
    font: var(--ui-type-strong)

  small
    color: var(--ui-text-muted)
    font: var(--ui-type-small)
</style>
