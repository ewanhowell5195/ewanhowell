<script setup>
  import { ref, computed } from "vue"
  import { useRoute } from "vue-router"
  import { marked } from "marked"
  import Page from "../components/Page.vue"
  import Link from "../components/Link.vue"
  import Icon from "../components/Icon.js"
  import Gallery from "../components/Gallery.vue"
  import PackCard from "../components/PackCard.vue"
  import ProjectHero from "../components/ProjectHero.vue"
  import ProjectStats from "../components/ProjectStats.vue"
  import DownloadPicker from "../components/DownloadPicker.vue"
  import { site } from "../lib/site.js"
  import { notFound } from "../router.js"
  import { fetchJSON, entryName, setFavicon, logoHeight } from "../lib/utils.js"
  import { entryFolder, entryNoun } from "../lib/entries.js"
  import { formatCount, formatDate } from "../lib/plugins.js"
  import ModsModal from "../components/ModsModal.vue"

  const props = defineProps({ name: String })

  site.selected = "/minecraft"

  const route = useRoute()
  const loading = ref(true)
  const index = ref()
  const entry = ref()
  const data = ref()
  const stats = ref({})
  const subtitles = ref({})
  const pickerOpen = ref(false)

  const base = computed(() => `/assets/images/${entryFolder(entry.value)}/${entry.value.id}`)
  const noun = computed(() => entryNoun(entry.value))
  const section = computed(() => ({ text: { map: "Maps", mod: "Mods", datapack: "Datapacks" }[entry.value.type] ?? "Resource Packs", to: `/minecraft/?tags=${entry.value.type ?? "resourcepack"}` }))
  const name = computed(() => entryName(entry.value))
  const pack = computed(() => stats.value[entry.value.id])
  const description = computed(() => marked.parse(data.value.description ?? "", { breaks: true }))
  const requirements = computed(() => data.value.requirements || null)
  const required = computed(() => requirements.value?.level === "required")
  const modsOpen = ref(false)
  const versionRange = computed(() => entry.value.versions.length > 1 ? `${entry.value.versions.at(-1)} to ${entry.value.versions[0]}` : entry.value.versions[0])
  const gallery = computed(() => (data.value.video ? [{ video: data.value.video }] : []).concat(entry.value.cover && data.value.galleryCover ? [{ image: `${base.value}/cover.jpg`, thumb: `${base.value}/thumbs/small/cover.avif` }] : [], (data.value.images ?? []).map(image => ({ image: `${base.value}/images/${image}.webp`, thumb: `${base.value}/thumbs/small/${image}.avif` }))))
  const versionTags = computed(() => {
    const covered = new Set(entry.value.versions)
    const series = []
    for (const version of index.value.versions) {
      const parts = version.split(".")
      const key = Number(parts[0]) > 1 ? parts[0] : parts.slice(0, 2).join(".")
      if (series.at(-1)?.key !== key) series.push({ key, versions: [] })
      series.at(-1).versions.push(version)
    }
    const tags = []
    let full = []
    function flush() {
      if (full.length) tags.push(full.length > 1 ? `${full.at(-1)}.x–${full[0]}.x` : `${full[0]}.x`)
      full = []
    }
    for (const group of series) {
      const has = group.versions.filter(version => covered.has(version))
      if (has.length === group.versions.length) {
        full.push(group.key)
        continue
      }
      flush()
      let run = []
      for (const version of group.versions.concat([null])) {
        if (version && covered.has(version)) run.push(version)
        else if (run.length) {
          tags.push(run.length > 1 ? `${run.at(-1)}–${run[0]}` : run[0])
          run = []
        }
      }
    }
    flush()
    return tags
  })
  const loaderNames = { fabric: "Fabric", forge: "Forge", neoforge: "NeoForge", quilt: "Quilt" }
  const tags = computed(() => entry.value.tags.map(tag => ({ text: index.value.tags[tag], to: `/minecraft/?tags=${tag}` })))

  const statList = computed(() => {
    const list = []
    const p = pack.value
    if (p) list.push({ value: formatCount(p.total), name: "Downloads", title: p.total.toLocaleString() })
    if (p?.month) list.push({ value: formatCount(p.month), name: "This month", title: p.month.toLocaleString() })
    list.push({ value: versionRange.value, name: "Java Edition" })
    const released = entry.value.released ?? p?.published
    if (released) list.push({ value: formatDate(released), name: "Released" })
    const updated = p?.updated ?? released
    if (updated) list.push({ value: formatDate(updated), name: "Last updated" })
    return list
  })

  const similar = computed(() => {
    const tags = entry.value.tags
    const score = other => tags.filter(tag => other.tags.includes(tag)).length * 2 + (other.tags[0] === tags[0] ? 3 : 0)
    return index.value.entries.filter(other => other !== entry.value && score(other)).sort((a, b) => score(b) - score(a) || (stats.value[b.id]?.total ?? 0) - (stats.value[a.id]?.total ?? 0)).slice(0, 3)
  })

  function linkTo(link) {
    if (link.type === "entry") return `/minecraft/${link.name}`
    if (link.type === "guide") return `/guides/${link.name}`
    return null
  }

  async function load() {
    const [packIndex, packSubtitles, packStats] = await Promise.all([
      fetchJSON("minecraft"),
      fetchJSON("minecraft-subtitles"),
      fetch("/api/stats/minecraft").then(r => r.ok ? r.json() : null).catch(() => null)
    ])
    const found = packIndex?.entries.find(e => e.id === props.name)
    const packData = found && await fetch(`/assets/json/${entryFolder(found)}/${found.id}.json`).then(r => r.ok ? r.json() : null).catch(() => null)
    if (!packData) return notFound(route)
    index.value = packIndex
    entry.value = found
    data.value = packData
    subtitles.value = packSubtitles || {}
    stats.value = packStats?.packs ?? {}
    setFavicon(`${base.value}/icon.webp`)
    document.title = `${name.value} - ${packData.author ?? "Ewan Howell"}`
    loading.value = false
  }

  load()
</script>

<template>
  <Page :loading="loading">
    <template v-if="entry">
      <ProjectHero :section="section" :image="`${base}/images/${entry.image}.webp`" :title="name" :subtitle="data.subtitle" :author="data.author">
        <template v-if="!entry.plain" #icon>
          <img id="pack-icon" class="hero-icon" :src="`${base}/icon.webp`" alt="">
        </template>
        <template #actions>
          <button v-if="data.downloads?.length" class="button-download hero-button" @click="pickerOpen = true"><Icon name="download" /><span>Download</span></button>
        </template>
        <template v-if="!entry.plain && !entry.logoless" #aside>
          <img id="hero-logo" :src="`${base}/logo.webp`" :alt="name" @load="e => e.target.style.height = `${logoHeight(e.target, 2) * 220}px`">
        </template>
      </ProjectHero>
      <div class="container">
        <ProjectStats :stats="statList" />
        <div id="content">
          <div id="main">
            <Gallery v-if="gallery.length" :items="gallery" :group="`resourcepacks-${entry.id}`" />
            <section>
              <h2>About</h2>
              <div class="markdown" v-html="description"></div>
            </section>
          </div>
          <aside id="side">
            <div class="panel">
              <h3>Tags</h3>
              <div class="tags">
                <Link v-for="tag of tags" class="tag" :to="tag.to">{{ tag.text }}</Link>
              </div>
            </div>
            <div v-if="requirements" class="panel">
              <template v-if="requirements.level">
                <div class="panel-title">
                  <Icon name="extension" />
                  <h3>{{ required ? "Mods required" : "Mods optional" }}</h3>
                </div>
                <p class="panel-text">{{ required ? `This ${noun} needs OptiFine, or Fabric mods that do the same.` : `OptiFine or Fabric mods add extra features to this ${noun}, but they are not needed.` }}</p>
                <button class="related" @click="modsOpen = true"><Icon name="extension" />See mods</button>
              </template>
              <template v-if="requirements.sodium">
                <div class="panel-title">
                  <Icon name="extension" />
                  <h3>Using Sodium?</h3>
                </div>
                <p class="panel-text">Sodium needs an extra mod for this {{ noun }} to work properly.</p>
                <Link class="related" to="/minecraft/vanilla-shaders-for-sodium"><Icon name="extension" />Vanilla Shaders for Sodium</Link>
              </template>
            </div>
            <div class="panel">
              <h3>Supported versions</h3>
              <div class="version-list">
                <span v-for="version of versionTags" class="version">{{ version }}</span>
              </div>
            </div>
            <div v-if="data.loaders?.length" class="panel">
              <h3>Loaders</h3>
              <div class="version-list">
                <span v-for="loader of data.loaders" class="version">{{ loaderNames[loader] ?? loader }}</span>
              </div>
            </div>
            <div v-if="data.links?.length" class="panel">
              <h3>Links</h3>
              <div class="panel-list">
                <template v-for="link of data.links">
                  <Link v-if="linkTo(link)" class="related" :to="linkTo(link)"><Icon :name="link.type === 'guide' ? 'menu_book' : 'link'" />{{ link.text }}</Link>
                  <a v-else class="related" :href="link.link" target="_blank"><Icon :name="link.icon ?? 'open_in_new'" />{{ link.text }}</a>
                </template>
              </div>
            </div>
          </aside>
        </div>
        <section v-if="similar.length" id="similar">
          <h2>Similar projects</h2>
          <div id="similar-grid">
            <PackCard v-for="other of similar" :key="other.id" :entry="other" :subtitle="subtitles[other.id]" :downloads="stats[other.id] ? formatCount(stats[other.id].total) : null" />
          </div>
        </section>
      </div>
      <DownloadPicker v-if="pickerOpen" :name="name" :downloads="data.downloads" @close="pickerOpen = false" />
      <ModsModal v-if="modsOpen" :noun="noun" :required="required" :fabric="requirements.fabric" @close="modsOpen = false" />
    </template>
  </Page>
</template>

<style lang="stylus" scoped>
  @import "../styles/buttons.styl"
  @import "../styles/project.styl"

  #pack-icon
    image-rendering: pixelated
    background-color: var(--color-grey-dark)
    outline: 3px solid var(--color-grey)
    box-shadow: var(--box-shadow)

  #hero-logo
    height: 220px
    max-width: 38%
    object-fit: contain
    flex-shrink: 0
    filter: drop-shadow(0 10px 4px var(--color-text-shadow))

  .panel-title
    display: flex
    align-items: center
    gap: 10px

    .icon
      font-size: 24px

  .related + .panel-title
    margin-top: 12px

  button.related
    border: none
    font-family: inherit
    font-size: inherit
    cursor: pointer

  .panel-text
    margin: 0
    color: #CACAD4
    font-size: .9em
    line-height: 1.5em


  .version-list
    display: flex
    flex-wrap: wrap
    gap: 4px

  .version
    padding: 4px 8px
    background-color: var(--color-grey-light)
    color: var(--color-text-white)
    font-size: .85em

  #similar
    padding-bottom: 60px

  #similar-grid
    display: grid
    grid-template-columns: repeat(3, minmax(0, 1fr))
    gap: 20px

  @media (max-width: 1000px)
    #hero-logo
      display: none

  @media (max-width: 768px)
    #similar-grid
      grid-template-columns: repeat(2, minmax(0, 1fr))
      gap: 12px

      > :nth-child(3)
        display: none
</style>
