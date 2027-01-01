<template>
  <i class="spinner" role="status" aria-label="Loading"></i>
</template>

<style lang="stylus" scoped>
  .spinner
    display: block
    width: 18px
    height: 18px
    border: 2.5px solid unquote("color-mix(in srgb, currentColor 30%, transparent)")
    border-top-color: currentColor
    border-radius: 50%
    animation: spin .7s linear infinite

  @keyframes spin
    to
      transform: rotate(360deg)
</style>
