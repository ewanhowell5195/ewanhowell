<script setup>
  import { onMounted, onBeforeUnmount } from "vue"
  import Icon from "./Icon.js"

  defineProps({ title: String })
  const emit = defineEmits(["close"])

  function keydown(e) {
    if (e.key === "Escape") emit("close")
  }

  onMounted(() => document.addEventListener("keydown", keydown))
  onBeforeUnmount(() => document.removeEventListener("keydown", keydown))
</script>

<template>
  <Teleport to="body">
    <div class="modal-overlay" @click.self="emit('close')">
      <div class="modal" role="dialog" :aria-label="title">
        <div class="modal-head">
          <span class="modal-title">{{ title }}</span>
          <button class="modal-close" title="Close" @click="emit('close')"><Icon name="close" /></button>
        </div>
        <slot></slot>
      </div>
    </div>
  </Teleport>
</template>

<style lang="stylus" scoped>
  .modal-overlay
    position: fixed
    inset: 0
    z-index: 10
    display: flex
    align-items: center
    justify-content: center
    padding: 20px
    background-color: #000A
    animation: fade .15s

  .modal
    width: 100%
    max-width: 420px
    max-height: 100%
    overflow-y: auto
    background-color: var(--color-grey)
    box-shadow: var(--box-shadow)
    animation: rise .15s

  .modal-head
    display: flex
    align-items: center
    justify-content: space-between
    gap: 12px
    padding: 16px 16px 0 20px

  .modal-title
    font-size: 1.2em
    font-weight: 700

  .modal-close
    display: flex
    padding: 4px
    border: none
    background: none
    color: var(--color-text-white)
    opacity: .6
    cursor: pointer
    user-select: none

    &:hover
      opacity: 1

  @keyframes fade
    from
      opacity: 0

  @keyframes rise
    from
      translate: 0 12px
      opacity: 0
</style>
