<script setup>
  import Link from "./Link.vue"

  defineProps({ image: String, title: String, subtitle: String, author: String, section: Object })
</script>

<template>
  <div class="hero">
    <div v-if="image" class="hero-image" :style="{ backgroundImage: `url('${image}')` }"></div>
    <slot v-else name="background"></slot>
    <div class="hero-shade"></div>
    <div class="hero-inner">
      <div class="hero-text">
        <Link v-if="section" class="hero-section" :to="section.to">{{ section.text }}</Link>
        <div class="hero-title">
          <slot name="icon"></slot>
          <h1>{{ title }}</h1>
        </div>
        <p v-if="subtitle" class="hero-subtitle">{{ subtitle }}</p>
        <div v-if="author" class="hero-author">By {{ author }}</div>
        <div class="hero-actions">
          <slot name="actions"></slot>
        </div>
      </div>
      <slot name="aside"></slot>
    </div>
  </div>
</template>

<style lang="stylus" scoped>
  .hero
    position: relative
    overflow: hidden
    background-color: var(--color-grey-dark)

  .hero-image
    position: absolute
    inset: 0
    background-size: cover
    background-position: 50% 50%

  .hero-shade
    position: absolute
    inset: 0
    background: linear-gradient(90deg, #121212F2 0%, #121212D0 40%, #12121260 75%, #12121230), linear-gradient(transparent 60%, var(--color-grey-darker))

  .hero-inner
    position: relative
    display: flex
    align-items: center
    justify-content: space-between
    gap: 40px
    max-width: var(--content-width)
    min-height: 380px
    margin: 0 auto
    padding: 40px 20px 64px

  .hero-text
    display: flex
    flex-direction: column
    gap: 10px
    min-width: 0

  .hero-section
    width: fit-content
    color: #CCC
    font-size: .8em
    font-weight: 700
    letter-spacing: 3px
    text-decoration: none
    text-transform: uppercase
    user-select: none

    &:hover
      color: var(--color-text-white)

  .hero-title
    display: flex
    align-items: center
    gap: 16px

  h1
    margin: 0
    font-size: 3rem
    line-height: 1.1
    text-shadow: -4px 4px 1px var(--color-text-shadow)

  .hero-subtitle
    margin: 0
    font-size: 1.2em
    max-width: 640px
    line-height: 1.4
    white-space: pre-line

  .hero-author
    color: #DDD
    font-weight: 700

  .hero-actions
    display: flex
    flex-wrap: wrap
    align-items: center
    gap: 16px
    margin-top: 12px

  @media (max-width: 768px)
    .hero-inner
      min-height: 0
      padding-top: 24px
      padding-bottom: 40px

    h1
      font-size: 2rem
      overflow-wrap: anywhere

    .hero-subtitle
      font-size: 1em
</style>
