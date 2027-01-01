<script setup>
  import Spinner from "./Spinner.vue"
</script>

<template>
  <div class="loading"><Spinner /></div>
</template>

<style lang="stylus" scoped>
  .loading
    display: flex
    align-items: center
    justify-content: center
    min-height: 240px
    color: var(--ui-text-muted)
    animation: appear .2s .3s both

    .spinner
      width: 28px
      height: 28px

  @keyframes appear
    from
      opacity: 0
</style>
