<script setup>
  import { ref, computed, onBeforeUnmount } from "vue"
  import Link from "./Link.vue"
  import Icon from "./Icon.js"
  import { fetchJSON, entryName } from "../lib/utils.js"

  const props = defineProps({ entry: Object, subtitle: String, downloads: String })

  const base = computed(() => `/assets/images/resourcepacks/${props.entry.id}`)
  const slides = ref([])
  const current = ref(-1)
  const logoFade = 300
  let timer
  let fadeTimer
  let hovering = false

  function logoStyle() {
    if (props.entry.logoless) return props.entry.fontsize ? { fontSize: `${props.entry.fontsize}rem` } : {}
    return { backgroundImage: `url("${base.value}/logo.webp")` }
  }

  function preload(i) {
    const slide = slides.value[i]
    if (!slide || slide.loaded) return
    const img = new Image()
    img.onload = () => slide.loaded = true
    img.src = slide.url
  }

  function advance() {
    const next = current.value + 1 < slides.value.length ? current.value + 1 : -1
    if (next !== -1 && !slides.value[next].loaded) return preload(next)
    current.value = next
    preload(next + 1)
  }

  async function start() {
    hovering = true
    const hovered = performance.now()
    if (!slides.value.length) {
      const images = (await fetchJSON(`resourcepacks/${props.entry.id}`))?.images ?? []
      const first = images.indexOf(props.entry.image)
      const ordered = images.slice(first + 1).concat(images.slice(0, first + 1)).filter(image => image !== props.entry.image)
      slides.value = ordered.map(image => ({ url: `${base.value}/thumbs/${image}.avif`, loaded: false }))
    }
    if (!hovering || !slides.value.length) return
    preload(0)
    clearTimeout(fadeTimer)
    clearInterval(timer)
    fadeTimer = setTimeout(() => {
      if (!hovering) return
      advance()
      timer = setInterval(advance, 1400)
    }, Math.max(0, logoFade + 400 - (performance.now() - hovered)))
  }

  function stop() {
    hovering = false
    clearTimeout(fadeTimer)
    clearInterval(timer)
    current.value = -1
  }

  onBeforeUnmount(() => {
    clearTimeout(fadeTimer)
    clearInterval(timer)
  })
</script>

<template>
  <Link class="pack" :to="`/resourcepacks/${entry.id}`" @mouseenter="start" @mouseleave="stop">
    <div class="pack-images">
      <div class="pack-image" :style="{ backgroundImage: `url('${base}/thumbs/${entry.image}.avif')` }"></div>
      <div v-for="(slide, i) of slides" class="pack-image slide" :class="{ active: i === current }" :style="slide.loaded ? { backgroundImage: `url('${slide.url}')` } : {}"></div>
      <div class="logo" :style="logoStyle()">{{ entry.logoless ? entryName(entry) : "" }}</div>
      <div v-if="entry.requirements === 'required'" class="mods" title="Requires OptiFine or Fabric mods"><Icon name="extension" /></div>
    </div>
    <div class="pack-body">
      <div class="pack-top">
        <img class="pack-icon" :src="`${base}/icon.webp`" loading="lazy">
        <span v-if="downloads" class="pack-downloads"><Icon name="download" />{{ downloads }}</span>
      </div>
      <div class="pack-name">{{ entryName(entry) }}</div>
      <div v-if="subtitle" class="pack-subtitle">{{ subtitle }}</div>
    </div>
  </Link>
</template>

<style lang="stylus" scoped>
  .pack
    display: flex
    flex-direction: column
    background-color: var(--color-grey)
    color: var(--color-text-white)
    text-decoration: none
    box-shadow: var(--box-shadow)
    transition: background-color .15s, translate .15s

    &:hover
      background-color: var(--color-grey-light)
      translate: 0 -3px

    &:hover .logo
      opacity: 0

  .pack-images
    position: relative
    aspect-ratio: 16 / 9
    overflow: hidden
    background-color: var(--color-grey-dark)

    &::after
      content: ""
      position: absolute
      inset: 50% 0 0
      background: linear-gradient(transparent, #0006)
      pointer-events: none

  .pack-image
    position: absolute
    inset: 0
    background-size: cover
    background-position: 50% 50%

  .slide
    opacity: 0
    transition: opacity .6s

    &.active
      opacity: 1

  .logo
    position: absolute
    inset: 20px 24px
    z-index: 1
    display: flex
    align-items: center
    justify-content: center
    background-size: contain
    background-position: 50% 50%
    background-repeat: no-repeat
    filter: drop-shadow(0 10px 4px var(--color-text-shadow))
    font-size: 2.25rem
    font-weight: 700
    text-align: center
    transition: opacity .3s

  .mods
    position: absolute
    top: 0
    right: 0
    z-index: 1
    display: flex
    padding: 4px
    background-color: #000A
    color: var(--color-text-white)

    .icon
      font-size: 22px

  .pack-body
    padding: 0 16px 16px
    display: flex
    flex-direction: column

  .pack-top
    display: flex
    align-items: flex-start
    justify-content: space-between
    gap: 12px
    margin-bottom: 10px

  .pack-icon
    position: relative
    z-index: 2
    width: 64px
    height: 64px
    margin-top: -32px
    flex-shrink: 0
    image-rendering: pixelated
    background-color: var(--color-grey-dark)
    outline: 3px solid var(--color-grey)
    box-shadow: var(--box-shadow)
    transition: outline-color .15s

  .pack:hover .pack-icon
    outline-color: var(--color-grey-light)

  .pack-downloads
    margin-top: 10px
    display: flex
    align-items: center
    gap: 4px
    font-size: .9em
    font-weight: 700
    opacity: .7

    .icon
      font-size: 18px

  .pack-name
    font-size: 1.2em
    font-weight: 700
    line-height: 1.25
    margin-bottom: 4px

  .pack-subtitle
    font-size: .9em
    line-height: 1.4
    opacity: .7
    display: -webkit-box
    -webkit-line-clamp: 2
    -webkit-box-orient: vertical
    overflow: hidden

  @media only screen and (max-width: 768px)
    .logo
      inset: 10px 8px
      font-size: 1.3rem !important

    .mods .icon
      font-size: 16px

    .pack-body
      padding: 0 10px 10px

    .pack-top
      margin-bottom: 6px

    .pack-icon
      width: 40px
      height: 40px
      margin-top: -20px

    .pack-downloads
      margin-top: 6px
      font-size: .75em

      .icon
        font-size: 14px

    .pack-name
      font-size: 1em

    .pack-subtitle
      font-size: .8em
</style>
