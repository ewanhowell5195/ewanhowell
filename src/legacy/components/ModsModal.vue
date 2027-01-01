<script setup>
  import Modal from "./Modal.vue"
  import { modNames } from "../lib/mods.js"

  defineProps({ required: Boolean, fabric: Array, noun: { type: String, default: "pack" } })
  const emit = defineEmits(["close"])
</script>

<template>
  <Modal :title="required ? 'Mods required' : 'Mods optional'" @close="emit('close')">
    <div class="mods-body">
      <p class="mods-text">{{ required ? `This ${noun} needs OptiFine to work properly.` : `OptiFine adds extra features to this ${noun}, but it is not needed.` }}</p>
      <a class="mod optifine" href="https://optifine.net/downloads" target="_blank"><img src="/assets/images/logo/optifine.webp" alt="">OptiFine</a>
      <template v-if="fabric?.length">
        <div class="mods-group">Or on Fabric, use these mods instead</div>
        <a v-for="slug of fabric" class="mod" :href="`https://modrinth.com/mod/${slug}`" target="_blank"><span class="mod-logo"></span>{{ modNames[slug] ?? slug }}</a>
      </template>
    </div>
  </Modal>
</template>

<style lang="stylus" scoped>
  .mods-body
    display: flex
    flex-direction: column
    gap: 8px
    padding: 16px 20px 20px

  .mods-text
    margin: 0 0 8px
    color: #CACAD4
    font-size: .9em
    line-height: 1.5

  .mods-group
    margin: 12px 0 0
    font-size: .75em
    font-weight: 700
    letter-spacing: 2px
    text-transform: uppercase
    opacity: .6

  .mod
    display: flex
    align-items: center
    gap: 12px
    padding: 12px 14px
    background-color: var(--color-grey-light)
    color: var(--color-text-white)
    font-weight: 700
    text-decoration: none
    user-select: none
    transition: background-color .15s, filter .15s

    &:hover
      background-color: var(--color-grey-lighter)

    img
      width: 24px
      height: 24px

    &.optifine
      background: var(--gradient-optifine)
      color: var(--color-text-optifine)
      text-shadow: 0 2px 1px var(--color-text-shadow-optifine)
      padding: 0 14px 0 0

      img
        width: 48px
        height: 48px
        image-rendering: pixelated

      &:hover
        filter: brightness(1.15)

  .mod-logo
    width: 24px
    height: 24px
    flex-shrink: 0
    background-color: #00AF5C
    mask: url("/assets/images/platforms/modrinth.svg") center / contain no-repeat
</style>
