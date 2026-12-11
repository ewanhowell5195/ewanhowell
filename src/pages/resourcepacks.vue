<script setup>
  import { ref, computed, watch } from "vue"
  import { useRoute } from "vue-router"
  import Page from "../components/Page.vue"
  import Icon from "../components/Icon.js"
  import PackCard from "../components/PackCard.vue"
  import HeroMosaic from "../components/HeroMosaic.vue"
  import { site } from "../lib/site.js"
  import { versionGroups } from "../lib/versions.js"
  import { silentNavigate } from "../router.js"
  import { fetchJSON, entryName, toURLParams, gtag } from "../lib/utils.js"

  site.selected = "/resourcepacks"

  const route = useRoute()
  const sorts = { recent: "Recently popular", popular: "Most popular", newest: "Newest", updated: "Last updated", name: "Name" }
  const requires = ["optifine", "optifine-optional", "no-optifine"]

  const loading = ref(true)
  const index = ref()
  const stats = ref({})
  const subtitles = ref({})
  const version = ref("all")
  const selected = ref([])
  const sort = ref("popular")
  const search = ref("")
  const filtersOpen = ref(false)
  const month = new Date().getMonth() + 1

  const tagNames = computed(() => Object.assign({}, index.value.tags, { optifine: "Required", "optifine-optional": "Optional", "no-optifine": "Not used" }))
  const hasRecent = computed(() => Object.values(stats.value).some(pack => pack.month !== null))
  const defaultSort = computed(() => hasRecent.value ? "recent" : "popular")
  const sortOptions = computed(() => Object.entries(sorts).filter(([id]) => id !== "recent" || hasRecent.value))
  const totalDownloads = computed(() => Object.values(stats.value).reduce((sum, pack) => sum + pack.total, 0))
  const monthDownloads = computed(() => Object.values(stats.value).reduce((sum, pack) => sum + (pack.month ?? 0), 0))

  const heroImages = ref([])

  function tagsOf(entry) {
    return entry.tags.concat(entry.optifine === 1 ? "optifine-optional" : entry.optifine ? "optifine" : "no-optifine")
  }

  function matchesSearch(entry) {
    const text = search.value.toLowerCase().replace(/&/g, "and").trim()
    if (!text) return true
    const name = entryName(entry).toLowerCase().replace(/&/g, "and")
    return name.includes(text) || entry.id.includes(text) || name.replace(/[^a-z0-9]/g, "").includes(text.replace(/\s/g, "")) || tagsOf(entry).some(tag => tagNames.value[tag].toLowerCase() === text)
  }

  const base = computed(() => index.value.entries.filter(entry => (version.value === "all" || entry.versions.includes(version.value)) && matchesSearch(entry)))

  const tagCounts = computed(() => {
    const counts = {}
    for (const entry of base.value) {
      if (!selected.value.every(tag => tagsOf(entry).includes(tag))) continue
      for (const tag of tagsOf(entry)) counts[tag] = (counts[tag] ?? 0) + 1
    }
    return counts
  })

  const tagGroups = computed(() => {
    const types = new Set(index.value.entries.map(entry => entry.tags[0]))
    const visible = Object.keys(tagNames.value).filter(tag => selected.value.includes(tag) || tagCounts.value[tag])
    return [
      { name: "Type", tags: visible.filter(tag => types.has(tag)) },
      { name: "Content", tags: visible.filter(tag => !types.has(tag) && !requires.includes(tag)) },
      { name: "OptiFine", tags: visible.filter(tag => requires.includes(tag)) }
    ].filter(group => group.tags.length)
  })

  const activeCount = computed(() => selected.value.length + (version.value === "all" ? 0 : 1))

  function latestVersion(entry) {
    return index.value.versions.indexOf(entry.versions[0])
  }

  const results = computed(() => {
    const list = base.value.filter(entry => selected.value.every(tag => tagsOf(entry).includes(tag)))
    const order = new Map(index.value.entries.map((entry, i) => [entry, i]))
    const seasonal = entry => sort.value === defaultSort.value && entry.featured?.includes(month) ? 0 : 1
    const compare = {
      popular: (a, b) => (stats.value[b.id]?.total ?? -1) - (stats.value[a.id]?.total ?? -1),
      recent: (a, b) => (stats.value[b.id]?.month ?? -1) - (stats.value[a.id]?.month ?? -1),
      newest: (a, b) => (stats.value[b.id]?.published ?? "").localeCompare(stats.value[a.id]?.published ?? ""),
      updated: (a, b) => (stats.value[b.id]?.updated ?? "").localeCompare(stats.value[a.id]?.updated ?? ""),
      name: (a, b) => entryName(a).localeCompare(entryName(b))
    }[sort.value]
    return list.sort((a, b) => seasonal(a) - seasonal(b) || compare(a, b) || latestVersion(a) - latestVersion(b) || order.get(a) - order.get(b))
  })

  const groupedVersions = computed(() => versionGroups(index.value.versions.map(id => ({ id }))))

  function chooseVersion(id) {
    version.value = version.value === id ? "all" : id
  }

  function short(value) {
    return Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value)
  }

  function toggleTag(tag) {
    if (selected.value.includes(tag)) selected.value = selected.value.filter(e => e !== tag)
    else selected.value = selected.value.concat(tag)
  }

  function clearFilters() {
    selected.value = []
    version.value = "all"
  }

  function clearAll() {
    clearFilters()
    search.value = ""
  }

  let searchTimeout
  watch([version, selected, sort, search], () => {
    const params = {
      version: version.value === "all" ? undefined : version.value,
      tags: selected.value.length ? selected.value.join(",") : undefined,
      sort: sort.value === defaultSort.value ? undefined : sort.value,
      search: search.value || undefined
    }
    silentNavigate(`/resourcepacks/${toURLParams(params)}`, true)
    const parts = document.title.split(" - ")
    document.title = (version.value === "all" ? [parts[0]] : [parts[0], version.value]).concat(parts.at(-1)).join(" - ")
    clearTimeout(searchTimeout)
    if (search.value) searchTimeout = setTimeout(() => gtag("event", "search", { search_term: search.value }), 1000)
  })

  Promise.all([
    fetchJSON("resourcepacks"),
    fetchJSON("resourcepack-subtitles"),
    fetchJSON("resourcepack-images"),
    fetch("/api/stats/resourcepacks").then(r => r.ok ? r.json() : null).catch(() => null)
  ]).then(([data, packSubtitles, packImages, packStats]) => {
    index.value = data
    subtitles.value = packSubtitles || {}
    heroImages.value = Object.entries(packImages || {}).flatMap(([id, images]) => images.map(image => `/assets/images/resourcepacks/${id}/thumbs/small/${image}.avif`))
    stats.value = packStats?.packs ?? {}
    const query = route.query
    if (data.versions.includes(query.version)) version.value = query.version
    if (query.tags) selected.value = query.tags.split(",").filter(tag => tag in tagNames.value)
    sort.value = query.sort in sorts && (query.sort !== "recent" || hasRecent.value) ? query.sort : defaultSort.value
    if (query.search) search.value = query.search
    loading.value = false
  })
</script>

<template>
  <Page :loading="loading">
    <template v-if="index">
      <div id="hero">
        <HeroMosaic v-if="heroImages.length" :images="heroImages" />
        <div class="container hero-inner">
          <h1>Resource Packs</h1>
          <p>Every resource pack I have made for Minecraft Java Edition, all free to download!</p>
          <div id="hero-stats">
            <div class="stat"><span class="stat-value">{{ index.entries.length }}</span>Packs</div>
            <div v-if="totalDownloads" class="stat"><span class="stat-value">{{ short(totalDownloads) }}</span>Downloads</div>
            <div v-if="hasRecent" class="stat"><span class="stat-value">{{ short(monthDownloads) }}</span>This month</div>
          </div>
        </div>
      </div>
      <div class="container" id="content">
        <aside id="filters" :class="{ open: filtersOpen }">
          <div id="filters-controls">
            <label id="search">
              <Icon name="search" />
              <input v-model="search" placeholder="Search packs..." @keypress.enter="e => e.currentTarget.blur()">
              <Icon v-if="search" name="close" class="clear-search" @click.prevent="search = ''" />
            </label>
            <label id="sort">
              <Icon name="sort" />
              <select v-model="sort">
                <option v-for="[id, name] of sortOptions" :value="id">{{ name }}</option>
              </select>
              <Icon name="expand_more" class="sort-arrow" />
            </label>
          </div>
          <button id="filters-toggle" @click="filtersOpen = !filtersOpen">
            <Icon name="tune" />
            <span>Filters</span>
            <span v-if="activeCount" class="active-count">{{ activeCount }}</span>
            <Icon name="expand_more" class="expand" />
          </button>
          <div id="filters-body">
            <div class="filters-head">
              <span class="filters-title">Filters</span>
              <button v-if="activeCount" class="filters-clear" @click="clearFilters"><Icon name="close" />Clear</button>
            </div>
            <section>
              <h3>Version</h3>
              <a class="version-option all" :class="{ selected: version === 'all' }" href="/resourcepacks/" @click.prevent="version = 'all'">All versions<span class="count">{{ index.entries.length }}</span></a>
              <div v-for="group of groupedVersions" class="version-group">
                <div class="version-group-name">{{ group.name }}</div>
                <div class="version-grid">
                  <a v-for="option of group.versions" class="version-option" :class="{ selected: version === option.id }" :href="`/resourcepacks/?version=${option.id}`" @click.prevent="chooseVersion(option.id)">{{ option.id }}</a>
                </div>
              </div>
            </section>
            <section v-for="group of tagGroups">
              <h3>{{ group.name }}</h3>
              <div class="tag-list">
                <button v-for="tag of group.tags" class="tag" :class="{ selected: selected.includes(tag), optifine: tag !== 'no-optifine' && requires.includes(tag) }" @click="toggleTag(tag)">
                  {{ tagNames[tag] }}<span class="count">{{ tagCounts[tag] ?? 0 }}</span>
                </button>
              </div>
            </section>
          </div>
        </aside>
        <div id="main">
          <div id="result-count">{{ results.length }} {{ results.length === 1 ? "pack" : "packs" }}</div>
          <div v-if="results.length" id="packs">
            <PackCard v-for="entry of results" :key="entry.id" :entry="entry" :subtitle="subtitles[entry.id]" :downloads="stats[entry.id] ? short(stats[entry.id].total) : null" />
          </div>
          <div v-else id="no-results">
            <div>No resource packs match those filters</div>
            <button class="tag" @click="clearAll">Clear filters</button>
          </div>
        </div>
      </div>
    </template>
  </Page>
</template>

<style lang="stylus" scoped>
  .container
    max-width: var(--content-width)
    margin: 0 auto
    padding: 0 20px

  #hero
    position: relative
    height: 360px
    overflow: hidden

    &::after
      content: ""
      position: absolute
      inset: 0
      background: radial-gradient(1100px 520px at calc(50% - 320px) 50%, #121212ee, #12121280 60%, #12121240), linear-gradient(transparent 55%, var(--color-grey-darker))

    h1
      margin: 0
      font-size: 3.2em
      text-shadow: -4px 4px 1px var(--color-text-shadow)

    p
      margin: 10px 0 0
      font-size: 1.15em
      opacity: .85

  .hero-inner
    position: relative
    z-index: 1
    height: 100%
    display: flex
    flex-direction: column
    justify-content: center

  #hero-stats
    display: flex
    flex-wrap: wrap
    margin-top: 20px

  .stat
    padding: 0 24px
    font-size: .8em
    letter-spacing: .1em
    text-transform: uppercase
    color: #FFFFFFA6

    &:first-child
      padding-left: 0

    & + .stat
      border-left: 2px solid #FFFFFF33

  .stat-value
    display: block
    margin-bottom: 4px
    font-size: 2.5em
    font-weight: 700
    line-height: 1
    letter-spacing: 0
    color: var(--color-text-white)
    text-shadow: var(--text-shadow)

  #filters-controls
    padding: 16px 16px 0
    display: flex
    flex-direction: column
    gap: 8px

  #search
    display: flex
    align-items: center
    gap: 4px
    padding: 0 8px
    background-color: var(--color-grey-dark)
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
      text-overflow: ellipsis

      &::placeholder
        color: #FFFFFF70

  .clear-search
    cursor: pointer
    user-select: none
    font-size: 20px !important

    &:hover
      opacity: 1 !important

  #sort
    position: relative
    display: flex
    align-items: center
    gap: 4px
    padding: 0 8px
    background-color: var(--color-grey-light)
    cursor: pointer
    user-select: none
    transition: background-color .15s

    &:hover
      background-color: var(--color-grey-lighter)

    .icon
      font-size: 22px
      opacity: .7
      pointer-events: none

    select
      flex: 1
      min-width: 0
      height: 38px
      padding: 0 4px
      appearance: none
      border: none
      outline: none
      background: none
      color: var(--color-text-white)
      font-family: inherit
      font-size: 1em
      font-weight: 700
      cursor: pointer

      option
        background-color: var(--color-grey)

  #content
    padding-top: 24px
    padding-bottom: 60px
    display: grid
    grid-template-columns: 250px minmax(0, 1fr)
    align-items: start
    gap: 24px

  #filters
    position: sticky
    top: calc(var(--header-height) + 24px)
    max-height: calc(100vh - var(--header-height) - 48px)
    overflow-y: auto
    scrollbar-width: thin
    scrollbar-color: var(--color-grey-lighter) transparent
    background-color: var(--color-grey)
    box-shadow: var(--box-shadow)

  #filters-toggle
    display: none

  #filters-body
    padding: 14px 16px 18px
    display: flex
    flex-direction: column
    gap: 20px

  .filters-head
    display: flex
    align-items: center
    justify-content: space-between
    min-height: 24px

  .filters-title
    font-weight: 700
    font-size: 1.1em

  .filters-clear
    display: flex
    align-items: center
    gap: 2px
    padding: 0
    border: none
    background: none
    color: var(--color-text-white)
    font-family: inherit
    font-size: .85em
    opacity: .7
    cursor: pointer
    user-select: none

    &:hover
      opacity: 1

    .icon
      font-size: 16px

  section h3
    margin: 0 0 8px
    font-size: .75em
    letter-spacing: 2px
    text-transform: uppercase
    opacity: .6

  .version-group
    margin-top: 10px

  .version-group-name
    margin-bottom: 4px
    font-size: .75em
    font-weight: 700
    opacity: .5

  .version-grid
    display: grid
    grid-template-columns: repeat(4, minmax(0, 1fr))
    gap: 4px

  .version-option
    display: flex
    align-items: center
    justify-content: center
    gap: 4px
    padding: 5px 4px
    background-color: var(--color-grey-light)
    color: var(--color-text-white)
    font-size: .85em
    text-decoration: none
    white-space: nowrap
    user-select: none
    transition: background-color .15s

    &:hover
      background-color: var(--color-grey-lighter)

    &.selected
      background-color: var(--color-red)

    &.all
      justify-content: space-between
      padding: 6px 10px

  .count
    font-size: .8em
    opacity: .6

  .tag-list
    display: flex
    flex-wrap: wrap
    gap: 6px

  .tag
    display: flex
    align-items: center
    gap: 6px
    padding: 5px 10px
    border: none
    background-color: var(--color-grey-light)
    color: var(--color-text-white)
    font-family: inherit
    font-size: .85em
    cursor: pointer
    user-select: none
    transition: background-color .15s

    &:hover
      background-color: var(--color-grey-lighter)

    &.selected
      background-color: var(--color-red)

      &:hover
        background-color: var(--color-red-light)

    &.optifine.selected
      background: var(--gradient-optifine)

  #result-count
    margin-bottom: 12px
    font-size: .8em
    font-weight: 700
    letter-spacing: 2px
    text-transform: uppercase
    opacity: .6

  #packs
    display: grid
    grid-template-columns: repeat(3, minmax(0, 1fr))
    gap: 24px

  #no-results
    display: flex
    flex-direction: column
    align-items: center
    gap: 16px
    margin-top: 96px
    font-weight: 700
    font-size: 1.3em

    .tag
      font-size: .7em

  @media only screen and (max-width: 1200px)
    #packs
      grid-template-columns: repeat(2, minmax(0, 1fr))

  @media only screen and (max-width: 900px)
    #content
      grid-template-columns: minmax(0, 1fr)
      gap: 16px

    #filters
      position: static
      max-height: none
      overflow: visible

    #filters-controls
      padding: 12px 12px 0

    #filters-toggle
      display: flex
      align-items: center
      gap: 8px
      width: 100%
      padding: 10px 14px
      border: none
      background: none
      color: var(--color-text-white)
      font-family: inherit
      font-size: 1em
      font-weight: 700
      cursor: pointer
      user-select: none

      .expand
        margin-left: auto
        transition: transform .15s

    .active-count
      padding: 1px 7px
      background-color: var(--color-red)
      font-size: .8em

    #filters.open .expand
      transform: rotate(180deg)

    #filters-body
      display: none
      padding-top: 0

    #filters.open #filters-body
      display: flex

    .filters-title
      display: none

    .filters-head
      justify-content: flex-end
      min-height: 0

    .version-grid
      grid-template-columns: repeat(auto-fill, minmax(64px, 1fr))

  @media only screen and (max-width: 768px)
    #hero
      height: 280px

      &::after
        background: linear-gradient(#12121270, #121212b0 60%, var(--color-grey-darker))

      h1
        font-size: 2.2em

      p
        font-size: .95em

    #hero-stats
      margin-top: 16px

    .stat
      padding: 0 14px
      font-size: .65em

    #sort .icon:first-child
      display: none

    #packs
      grid-template-columns: repeat(2, minmax(0, 1fr))
      gap: 12px

</style>
