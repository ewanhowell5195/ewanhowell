<script setup>
  import { ref, computed, onMounted, onBeforeUnmount } from "vue"

  const props = defineProps({ images: Array })

  const angle = 8 * Math.PI / 180
  const gap = 6
  const root = ref()
  const size = ref({ width: 0, height: 0 })
  const pool = props.images.slice()
  const motion = []
  let observer

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = pool[i]
    pool[i] = pool[j]
    pool[j] = swap
  }

  function rowMotion(i) {
    motion[i] ??= { speed: .8 + Math.random() * .45, phase: Math.random() }
    return motion[i]
  }

  const layout = computed(() => {
    const { width, height } = size.value
    if (!width) return null
    const tileWidth = Math.max(width < 769 ? 100 : 150, width / 9)
    const tileHeight = tileWidth * 9 / 16
    const across = width * Math.cos(angle) + height * Math.sin(angle) + tileWidth * 2
    const down = width * Math.sin(angle) + height * Math.cos(angle) + tileHeight * 2
    const count = Math.ceil(down / (tileHeight + gap))
    const perRow = Math.ceil(across / (tileWidth + gap)) + 1
    const period = perRow * (tileWidth + gap)
    const rows = Array.from({ length: count }, (_, i) => {
      const tiles = Array.from({ length: perRow }, (_, j) => pool[(i * perRow + j) % pool.length])
      const { speed, phase } = rowMotion(i)
      const duration = period / (tileWidth / 12 * speed)
      return {
        tiles: tiles.concat(tiles),
        style: { "--period": `${period}px`, animationDuration: `${duration}s`, animationDelay: `${-phase * duration}s`, animationDirection: i % 2 ? "reverse" : "normal" }
      }
    })
    return {
      rows,
      tile: { width: `${tileWidth}px`, height: `${tileHeight}px` },
      grid: { width: `${across}px`, left: `${(width - across) / 2}px`, top: `${(height - count * (tileHeight + gap)) / 2}px` }
    }
  })

  onMounted(() => {
    observer = new ResizeObserver(([entry]) => size.value = { width: entry.contentRect.width, height: entry.contentRect.height })
    observer.observe(root.value)
  })

  onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="hero-mosaic" ref="root">
    <div v-if="layout" class="mosaic-grid" :style="layout.grid">
      <div v-for="row of layout.rows" class="mosaic-row" :style="row.style">
        <div v-for="tile of row.tiles" class="mosaic-tile" :style="Object.assign({ backgroundImage: `url('${tile}')` }, layout.tile)"></div>
      </div>
    </div>
  </div>
</template>

<style lang="stylus" scoped>
  .hero-mosaic
    position: absolute
    inset: 0
    overflow: hidden
    opacity: .6

  .mosaic-grid
    position: absolute
    display: flex
    flex-direction: column
    gap: 6px
    rotate: -8deg

  .mosaic-row
    display: flex
    gap: 6px
    width: max-content
    animation-name: drift
    animation-timing-function: linear
    animation-iteration-count: infinite

  .mosaic-tile
    flex-shrink: 0
    background-size: cover
    background-position: 50% 50%

  @keyframes drift
    to
      translate: calc(var(--period) * -1)

  @media (prefers-reduced-motion: reduce)
    .mosaic-row
      animation: none
</style>
