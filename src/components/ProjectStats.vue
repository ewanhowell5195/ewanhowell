<script setup>
  defineProps({ stats: Array })
</script>

<template>
  <div class="stats">
    <div v-for="stat of stats" class="stat">
      <div class="stat-value" :title="stat.title">{{ stat.value }}</div>
      <div class="stat-name">{{ stat.name }}</div>
    </div>
  </div>
</template>

<style lang="stylus" scoped>
  .stats
    position: relative
    display: grid
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr))
    margin-top: -24px
    background-color: var(--color-grey)
    box-shadow: var(--box-shadow)

  .stat
    padding: 18px 20px
    text-align: center

    &:not(:last-child)
      border-right: 1px solid var(--color-grey-light)

  .stat-value
    font-size: 1.3em
    font-weight: 700

  .stat-name
    margin-top: 4px
    color: #999
    font-size: .85em

  @media (max-width: 768px)
    .stats
      grid-template-columns: repeat(2, minmax(0, 1fr))

    .stat
      padding: 12px

      &:not(:last-child)
        border-right: none
</style>
