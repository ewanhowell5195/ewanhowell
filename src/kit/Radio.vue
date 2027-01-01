<script setup>
  defineProps({ value: null, disabled: Boolean })

  const picked = defineModel()
</script>

<template>
  <label class="radio" :class="{ disabled }">
    <input type="radio" v-model="picked" :value="value" :disabled="disabled">
    <i></i>
    <span><slot></slot></span>
  </label>
</template>

<style lang="stylus" scoped>
  @import "./check.styl"

  i
    border-radius: 50%

    &::after
      content: ""
      width: 10px
      height: 10px
      border-radius: 50%
      background-color: var(--ui-accent)
      transform: scale(0)
      transition: transform var(--ui-speed)

  input:checked + i::after
    transform: scale(1)
</style>
