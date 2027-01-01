<script setup>
  import Button from "./Button.vue"

  defineEmits(["retry"])
</script>

<template>
  <div class="failed" role="alert">
    <p><slot></slot></p>
    <Button @click="$emit('retry')">Try again</Button>
  </div>
</template>

<style lang="stylus" scoped>
  .failed
    display: flex
    flex-direction: column
    align-items: center
    gap: var(--ui-space-4)
    padding: var(--ui-space-9) 0
    text-align: center

  p
    margin: 0
    color: var(--ui-text-muted)
</style>
