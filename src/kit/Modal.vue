<script setup>
  import { ref, watch, nextTick } from "vue"

  defineProps({ title: String, wide: Boolean })
  defineEmits(["closed"])

  const open = defineModel({ type: Boolean })

  const dialog = ref()

  watch(open, async value => {
    if (!value) return
    await nextTick()
    dialog.value.showModal()
    dialog.value.querySelector(".body [autofocus]")?.focus()
  }, { immediate: true })
</script>

<template>
  <Transition name="modal" appear @after-leave="$emit('closed')">
    <dialog v-if="open" ref="dialog" :aria-label="title" @mousedown.self="open = false" @cancel.prevent="open = false">
      <div class="modal ui-level-3" :class="{ wide }" tabindex="-1" autofocus>
        <h3>{{ title }}</h3>
        <div class="body"><slot></slot></div>
        <div v-if="$slots.actions" class="actions"><slot name="actions"></slot></div>
      </div>
    </dialog>
  </Transition>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"

  dialog
    width: 100%
    height: 100%
    max-width: none
    max-height: none
    padding: var(--ui-space-4)
    border: none
    background-color: rgba(0, 0, 0, .6)
    color: inherit
    overflow: hidden auto
    overscroll-behavior: contain

    &[open]
      display: flex

    &::backdrop
      background: none

  .modal
    width: 100%
    max-width: 460px
    margin: auto
    padding: var(--ui-space-5)
    raised()
    border-radius: var(--ui-radius-panel)
    outline: none

  .wide
    max-width: 600px

  h3
    margin: 0
    font: var(--ui-type-heading)

  .body
    margin-top: var(--ui-space-2)
    color: var(--ui-text-soft)

  .actions
    display: flex
    flex-wrap: wrap
    justify-content: flex-end
    gap: var(--ui-space-3)
    margin-top: var(--ui-space-5)

  .modal-enter-active, .modal-leave-active
    transition: opacity var(--ui-speed)

  .modal-enter-from, .modal-leave-to
    opacity: 0
</style>
