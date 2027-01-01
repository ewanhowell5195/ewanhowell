<script setup>
  import { ref, shallowRef, reactive, computed, onMounted, onBeforeUnmount, useTemplateRef } from "vue"
  import Page from "../../components/Page.vue"
  import FileInput from "../../components/FileInput.vue"
  import { site } from "../../lib/site.js"
  import { readIcon, arrange } from "./icontester.js"

  site.selected = null

  const PADDING = 16
  const BORDER = 1
  const LABEL = 28
  const GAP = 20
  const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Crect width='256' height='256' fill='%23808080'/%3E%3C/svg%3E"
  const FRAME_CSS = `html, body { min-height: 0 !important; height: auto !important; overflow: hidden !important; scrollbar-gutter: auto !important } body { padding: ${PADDING}px !important; margin: 0 !important } img:not([src]) { visibility: hidden } :has([data-root]) { box-shadow: none !important; backdrop-filter: none !important } :has([data-root])::before, :has([data-root])::after { display: none !important }`

  const loading = ref(true)
  const sites = shallowRef([])
  const tab = ref("")
  const width = ref(0)
  const opened = reactive(new Set())
  const icon = shallowRef(null)
  const error = ref("")
  const cards = useTemplateRef("cards")
  const frames = new Map()

  const observer = new ResizeObserver(([entry]) => width.value = Math.floor(entry.contentRect.width))

  const layouts = computed(() => {
    const result = {}
    if (width.value) for (const { name, scenes } of sites.value) if (opened.has(name)) {
      const { boxes, height } = arrange(scenes.map(scene => ({ scene, w: scene.width + (PADDING + BORDER) * 2, h: scene.height + (PADDING + BORDER) * 2 + LABEL })), width.value, GAP)
      result[name] = { height: `${height}px`, boxes: boxes.map(({ card, x, y, w, h }) => ({ scene: card.scene, style: { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` } })) }
    }
    return result
  })

  function fill(frame, name) {
    const doc = frame.contentDocument
    const src = icon.value?.[name === "Modrinth" ? "modrinth" : "original"] ?? PLACEHOLDER
    for (const image of doc.querySelectorAll("[data-icon], [data-avatar]")) image.src = src
    if (icon.value) for (const el of doc.querySelectorAll("[data-color]")) el.style.setProperty("--_project-color", icon.value.colour)
  }

  function frameLoad(frame, name) {
    frames.set(frame, name)
    fill(frame, name)
  }

  function show(name) {
    tab.value = name
    opened.add(name)
  }

  function revoke() {
    if (!icon.value) return
    URL.revokeObjectURL(icon.value.original)
    URL.revokeObjectURL(icon.value.modrinth)
  }

  async function change([file]) {
    if (!file) return
    error.value = ""
    try {
      const next = await readIcon(file)
      revoke()
      icon.value = next
      frames.forEach((name, frame) => fill(frame, name))
    } catch (err) {
      console.error(err)
      error.value = "Please provide a PNG, JPEG, WebP or GIF file"
    }
  }

  onMounted(async () => {
    const data = await fetch("/assets/json/icontester.json").then(r => r.json())
    for (const { css, scenes } of data) for (const scene of scenes) scene.html = `<!DOCTYPE html><html class="dark-mode"><head><meta charset="utf-8"><style>${css}</style><style>${scene.css}</style><style>${FRAME_CSS}</style></head><body>${scene.body}</body></html>`
    sites.value = data
    show(data[0].name)
    observer.observe(cards.value)
    loading.value = false
  })

  onBeforeUnmount(() => {
    observer.disconnect()
    revoke()
  })
</script>

<template>
  <Page :loading="loading">
    <div class="container">
      <h1>Icon Tester</h1>
      <p>This is a tool that shows you how an icon will look on different websites and in Minecraft, at the sizes they show it.</p>
      <p>Please provide the icon you would like to test.</p>
      <FileInput @change="change" />
      <div v-if="error" class="error" role="alert">{{ error }}</div>
      <div class="tabs" role="tablist">
        <button v-for="{ name } of sites" :key="name" class="tab" :class="{ active: tab === name }" role="tab" :aria-selected="tab === name" @click="show(name)">{{ name }}</button>
      </div>
      <div ref="cards">
        <template v-for="{ name } of sites" :key="name">
          <div v-if="layouts[name]" v-show="tab === name" class="cards" :data-site="name" :style="{ height: layouts[name].height }">
            <figure v-for="{ scene, style } of layouts[name].boxes" :key="scene.label" :style="style">
              <figcaption>{{ scene.label }} <span>{{ scene.sizes }}</span></figcaption>
              <div class="card" :style="{ background: scene.background }">
                <div inert :style="{ width: `${scene.width + PADDING * 2}px`, height: `${scene.height + PADDING * 2}px` }">
                  <iframe :title="`${name}: ${scene.label}`" :srcdoc="scene.html" :style="{ left: `${-scene.x}px`, top: `${-scene.y}px`, height: `${scene.y + scene.height + PADDING * 2}px` }" @load="e => frameLoad(e.target, name)"></iframe>
                </div>
              </div>
            </figure>
          </div>
        </template>
      </div>
    </div>
  </Page>
</template>

<style lang="stylus" scoped>
  .container
    max-width: calc(var(--content-width) + 40px)
    margin: 0 auto
    padding: 0 20px 40px
    display: flex
    flex-direction: column

  h1
    margin: 0
    padding: 22px 0 0

  .error
    color: var(--color-red-light)
    padding-top: 12px

  .tabs
    display: flex
    flex-wrap: wrap
    gap: 10px
    margin: 20px 0

  .tab
    background-color: var(--color-grey-dark)
    cursor: pointer
    border: none
    border-top: 2px solid transparent
    font-size: 1em
    transition: background-color .15s, border-top .15s
    user-select: none
    padding: 10px 15px

    &:hover
      background-color: var(--color-grey-light)

    &.active
      background-color: var(--color-grey)
      border-top: 2px solid var(--color-red-light)

  .cards
    position: relative

  figure
    position: absolute
    display: flex
    flex-direction: column
    margin: 0

  figcaption
    height: 28px
    line-height: 20px
    white-space: nowrap

    span
      color: #AAA

  .card
    flex: 1
    display: flex
    overflow: hidden
    box-shadow: var(--box-shadow)
    border: 1px solid var(--color-grey-light)

    > div
      flex-shrink: 0
      margin: auto
      overflow: hidden

  iframe
    position: relative
    display: block
    width: 1300px
    border: none
</style>
