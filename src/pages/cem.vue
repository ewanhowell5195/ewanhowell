<script setup>
  import { ref, reactive, computed, shallowRef } from "vue"
  import { useRoute } from "vue-router"
  import { saveAs } from "file-saver"
  import Page from "../components/Page.vue"
  import Icon from "../components/Icon.js"
  import { silentNavigate } from "../router.js"
  import { site } from "../lib/site.js"
  import { compileJSON } from "../lib/json.js"
  import { analytics, fetchJSON, gtag, toTitleCase } from "../lib/utils.js"

  site.selected = null

  const route = useRoute()

  const loading = ref(true)
  const categories = ref([])
  const search = ref("")
  const popup = shallowRef()

  let models, searchTimeout

  const cards = computed(() => categories.value.flatMap(category => category.cards))
  const hasResults = category => category.cards.some(card => card.shown)

  function createCard(entity, args) {
    return reactive(Object.assign({
      id: entity.id,
      name: entity.name ?? toTitleCase((entity.file ?? entity.id).replace(/_/g, " ")),
      file: entity.file ?? entity.id,
      model: entity.model ?? entity.id,
      textureless: entity.textureless,
      shown: true
    }, args))
  }

  function parseCategory({ name, description, entities }) {
    const items = []
    let heading
    for (const entity of entities) {
      if (entity.type === "heading") {
        heading = entity.text
        items.push({ heading })
      } else if (entity.variants) {
        const model = entity.model ?? entity.id
        const variants = [entity].concat(entity.variants).map(variant => createCard(variant, { model: variant.model ?? model, section: heading, variant: true, shown: false }))
        items.push(createCard(entity, { variants, expanded: false }))
        items.push(...variants)
      } else {
        items.push(createCard(entity, { section: heading }))
      }
    }
    return { name, description, items, cards: items.filter(item => !item.heading) }
  }

  const replaceQuery = query => silentNavigate({ path: "/cem/", query }, true)

  const download = ({ model, file }) => saveAs(new Blob([compileJSON(model)]), `${file}.jem`)

  function formatPivot(value, width) {
    const whole = Math.trunc(value)
    return {
      padding: " ".repeat(Math.max(0, width - whole.toString().length)),
      text: whole === value ? whole.toString() : `${whole}.${(Math.round(value % 1 * 100) / 100).toString().split(".")[1]}`
    }
  }

  async function selectCard(card) {
    if (card.variants) {
      card.expanded = !card.expanded
      for (const variant of card.variants) variant.shown = card.expanded
      return
    }
    const model = JSON.parse(models[card.model].model)
    const query = Object.assign({}, route.query, { entity: card.id })
    if ("download" in query) {
      download({ model, file: card.file })
      delete query.download
    }
    const widths = [0, 1, 2].map(i => Math.max(0, ...model.models.map(part => (part.translate?.[i] ?? 0).toString().split(".")[0].length)))
    popup.value = {
      id: card.id,
      title: card.section ? `${card.name} [${card.section}]` : card.name,
      file: card.file,
      textureless: card.textureless,
      model,
      parts: model.models.map(part => ({ name: part.part, pivot: (part.translate ?? [0, 0, 0]).map((value, i) => formatPivot(value, widths[i])) }))
    }
    await replaceQuery(query)
    analytics()
  }

  function closePopup() {
    popup.value = null
    const { entity, ...query } = route.query
    replaceQuery(query)
  }

  async function onSearch() {
    clearTimeout(searchTimeout)
    const val = search.value.toLowerCase().replace(/_/g, " ")
    const underscored = val.replace(/\s/g, "_")
    for (const card of cards.value) {
      card.shown = val ? [card.name.toLowerCase(), card.id].some(e => e.includes(val) || e.includes(underscored)) : !card.variant
      if (!val && card.variants) card.expanded = false
    }
    searchTimeout = setTimeout(() => gtag("event", "search", { search_term: `CEM: ${val}` }), 1000)
    const query = Object.assign({}, route.query, { search: val })
    if (!val) delete query.search
    await replaceQuery(query)
  }

  async function load() {
    const data = await fetchJSON("cem_template_models")
    models = data.models
    categories.value = data.categories.filter(category => !category.type).map(parseCategory)
    const { entity, search: searchParam } = route.query
    if (entity) {
      const matches = cards.value.filter(card => card.id === entity)
      for (const card of matches) await selectCard(card)
      if (!matches.length) {
        const { entity, ...query } = route.query
        await replaceQuery(query)
      }
    }
    if (searchParam) {
      search.value = searchParam
      await onSearch()
    }
    loading.value = false
  }

  load()
</script>

<template>
  <Page :loading="loading">
    <div class="container">
      <div id="cem-header">
        <h1>OptiFine Custom Entity Models</h1>
        <label id="search">
          <Icon name="search" />
          <input v-model="search" placeholder="Search..." @input="onSearch" @keypress.enter="e => e.currentTarget.blur()">
        </label>
      </div>
      <div id="entity-container">
        <div v-for="category of categories" class="category">
          <div v-show="hasResults(category)" class="category-heading">
            <h2>{{ category.name }}</h2>
            <p>{{ category.description }}</p>
          </div>
          <div class="entities">
            <template v-for="item of category.items">
              <div v-if="item.heading" class="entity-heading">{{ item.heading }}</div>
              <div v-else v-show="item.shown" class="entity" :class="{ 'has-variants': item.variants, expanded: item.expanded, variant: item.variant }" @click="selectCard(item)">
                <img :src="`/assets/images/minecraft/renders/${item.id}.webp`" loading="lazy">
                <Icon v-if="item.variants" class="variant-toggle" :name="item.expanded ? 'remove' : 'add'" />
                <div>{{ item.name }}</div>
              </div>
            </template>
          </div>
        </div>
        <h2 v-if="categories.length && !categories.some(hasResults)" class="no-results">No results</h2>
      </div>
    </div>
    <div v-if="popup" class="entity-popup" @click.self="closePopup">
      <div class="entity-popup-container">
        <div class="entity-popup-contents">
          <div class="entity-info">
            <div class="entity-name">{{ popup.title }}</div>
            <div class="entity-parts">
              <table>
                <tr>
                  <th>Part name</th>
                  <th colspan="3">Pivot point location</th>
                </tr>
                <tr v-for="part of popup.parts">
                  <td>{{ part.name }}</td>
                  <td v-for="value of part.pivot" :data-padding="value.padding">{{ value.text }}</td>
                </tr>
              </table>
            </div>
          </div>
          <div class="entity-extras">
            <div v-if="!popup.textureless" class="entity-texture">
              <img :src="`/assets/images/minecraft/entities/${popup.id}.png`">
            </div>
            <div class="button-download" @click="download(popup)">
              <Icon name="download" />
              <span>Download Model</span>
            </div>
            <a class="button" title="Requires the CEM Template Loader plugin to be installed in the web app" :href="`https://web.blockbench.net/?plugins=cem_template_loader&model=${popup.id}&texture`" target="_blank">
              <Icon name="open_in_new" />
              <span>Open in Blockbench</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>

<style lang="stylus" scoped>
  @import "../styles/buttons.styl"

  .container
    max-width: calc(var(--content-width) + 40px)
    margin: 0 auto
    padding: 0 20px 40px

  #cem-header
    display: flex
    align-items: center
    justify-content: space-between
    gap: 20px
    position: sticky
    top: var(--header-height)
    z-index: 1
    background-color: var(--color-grey-darker)

  h1
    margin: 0
    padding: 22px 0

  h2
    margin: 0

  #search
    display: flex
    align-items: center
    gap: 4px
    width: 240px
    padding: 0 8px
    background-color: var(--color-grey)
    cursor: text

    .icon
      font-size: 22px
      opacity: .7

    input
      flex: 1
      min-width: 0
      height: 38px
      padding: 0 4px
      border: none
      outline: none
      background: none
      color: var(--color-text-white)
      font-family: inherit
      font-size: 1em

      &::placeholder
        color: #FFFFFF70

  .category-heading
    padding-top: 20px

    p
      margin: 8px 0 16px

  .entities
    display: flex
    flex-wrap: wrap
    gap: 4px

  .entity
    width: 120px
    height: 88px
    flex: 1
    display: flex
    flex-direction: column
    align-items: center
    position: relative
    padding: 2px 2px 20px
    background-color: var(--color-grey-light)
    transition: background-color .15s
    cursor: pointer
    user-select: none

    &:hover
      background-color: var(--color-red)

    > div
      position: absolute
      bottom: 0
      left: 0
      right: 0
      text-align: center

    > img
      width: 116px
      height: 66px
      object-fit: contain

  .variant-toggle
    position: absolute
    top: 4px
    right: 4px

  .entity.variant
    background-color: var(--color-grey)

    &:hover
      background-color: var(--color-red)

  .entity-heading
    min-width: 100%
    font-size: 18px
    padding: 4px 0

  .no-results
    padding-top: 20px

  .entity-popup
    position: fixed
    top: var(--header-height)
    bottom: 0
    left: 0
    right: 0
    background-color: #00000080
    z-index: 2
    display: flex
    justify-content: center
    align-items: center
    animation: fadeIn .25s forwards 1
    opacity: 0
    backdrop-filter: blur(3px)

  .entity-popup-container
    width: 680px
    height: 432px
    background-color: var(--color-grey)
    max-height: calc(100vh - var(--header-height) * 2)
    overflow-y: auto
    padding: 20px
    box-shadow: 0 8px 16px #000

  .entity-popup-contents
    display: flex
    gap: 20px
    height: 100%

  .entity-info
    flex: 1
    display: flex
    flex-direction: column
    gap: 20px

  .entity-parts
    width: 100%
    flex: 1 1 1px
    overflow-y: auto

    table
      width: 100%
      border-spacing: 0

      tr
        &:first-child
          position: sticky
          top: 0
          background-color: var(--color-grey)

        &:nth-child(2n)
          background-color: var(--color-grey-dark)

      th
        text-align: left
        font-weight: 700
        text-shadow: var(--text-shadow)
        padding-bottom: 10px

      td
        padding: 2.5px 0 2.5px
        white-space: pre

        &:first-child
          padding-left: 5px

        &:not(:first-child)
          font-family: Consolas, monospace

        &:nth-child(2), &:nth-child(3)
          width: 0
          padding-right: 10px

        &::before
          content: attr(data-padding)

  .entity-name
    font-size: 2.5rem
    font-weight: 700
    text-shadow: -4px 4px 1px var(--color-text-shadow)

  .entity-extras
    display: flex
    flex-direction: column
    gap: 10px

  .entity-texture
    image-rendering: pixelated
    box-sizing: border-box
    border-width: 10px
    border-style: solid
    border-image: url("/assets/images/misc/border.webp") 3
    box-shadow: var(--box-shadow)

    img
      width: 256px
      height: 256px
      object-fit: contain
      background-image: url("/assets/images/misc/transparent_dark.webp")
      display: block

  @media only screen and (max-width: 768px)
    #cem-header
      display: block
      padding-top: 38px

    #search
      position: fixed
      top: var(--header-height)
      left: 0
      width: 100vw

    .entity-popup-container
      width: 336px
      height: initial

    .entity-popup-contents
      flex-direction: column

    .entity-texture
      align-self: center

    .entity-parts
      max-height: 128px
      flex: 1
</style>
