<script setup>
  import { computed } from "vue"
  import { useCopy } from "../lib/copy.js"
  import { highlight } from "../lib/highlight.js"
  import IconButton from "./IconButton.vue"

  const props = defineProps({ code: String })

  const { copied, copy } = useCopy()

  const html = computed(() => highlight(props.code.trim()))
</script>

<template>
  <div class="code-block">
    <pre tabindex="0" v-html="html"></pre>
    <IconButton small ghost :icon="copied ? 'check' : 'content_copy'" :label="copied ? 'Copied' : 'Copy'" @click="copy(code.trim())" />
  </div>
</template>

<style lang="stylus" scoped>
  @import "./shared.styl"
  @import "./code.styl"

  .code-block
    display: flex
    align-items: flex-start
    border-radius: var(--ui-radius)
    background-color: var(--ui-field)

  pre
    flex: 1
    min-width: 0
    margin: 0
    padding: var(--ui-space-3) var(--ui-space-4)
    overflow-x: auto
    outline: none
    color: var(--ui-text)
    font: 13px/20px var(--ui-font-code)
    tab-size: 2

    &:focus-visible
      border-radius: var(--ui-radius)
      focus-ring()

  .icon-button
    margin: var(--ui-space-1)
</style>
