<script setup>
  import { ref, computed } from "vue"
  import { useRoute } from "vue-router"
  import Page from "../components/Page.vue"
  import Link from "../components/Link.vue"
  import Icon from "../components/Icon.js"
  import PluginIcon from "../components/PluginIcon.vue"
  import IconTiles from "../components/IconTiles.vue"
  import Gallery from "../components/Gallery.vue"
  import ProjectHero from "../components/ProjectHero.vue"
  import ProjectStats from "../components/ProjectStats.vue"
  import { site } from "../lib/site.js"
  import { notFound } from "../router.js"
  import { setFavicon } from "../lib/utils.js"
  import { loadPlugins, loadAbout, loadChangelog, formatCount, formatDate } from "../lib/plugins.js"
  import { slug } from "../lib/pluginRepo.js"

  const props = defineProps({ name: String })

  site.selected = "/plugins"

  const route = useRoute()
  const loading = ref(true)
  const plugin = ref()
  const all = ref([])
  const about = ref()
  const aboutLinks = ref([])
  const aboutVideo = ref()
  const changelog = ref([])
  const tab = ref("about")

  const platforms = { both: "Desktop and web", desktop: "Desktop only", web: "Web only" }

  const gallery = computed(() => {
    const items = (plugin.value.images ?? []).map(image => ({ image: `/assets/images/plugins/${plugin.value.slug}/images/${image}.webp` }))
    const video = aboutVideo.value ?? plugin.value.video
    if (video) items.unshift({ video })
    return items
  })
  const dependencies = computed(() => (plugin.value.dependencies ?? []).map(id => all.value.find(p => p.id === id) ?? { id, title: id, external: true }))
  const dependents = computed(() => all.value.filter(p => p.dependencies?.includes(plugin.value.id)))
  const banner = computed(() => plugin.value.card ? `/assets/images/plugins/${plugin.value.slug}/images/${plugin.value.card}.webp` : null)
  const tags = computed(() => (plugin.value.tags ?? []).map(tag => ({ text: tag, to: `/plugins?tag=${encodeURIComponent(tag)}` })))

  const statList = computed(() => {
    const p = plugin.value
    const list = [{ value: p.version, name: "Version" }]
    if (p.weekly !== null) list.push({ value: formatCount(p.weekly), name: "Installs per week" })
    if (p.total !== null) list.push({ value: formatCount(p.total), name: "Installs in total", title: p.total.toLocaleString() })
    if (p.creation_date) list.push({ value: formatDate(p.creation_date), name: "Released" })
    if (changelog.value[0]?.date && formatDate(changelog.value[0].date) !== formatDate(p.creation_date)) list.push({ value: formatDate(changelog.value[0].date), name: "Last updated" })
    list.push({ value: platforms[p.variant] ?? p.variant, name: `Blockbench ${p.min_version}+` })
    return list
  })

  async function load() {
    let plugins
    try {
      plugins = await loadPlugins()
    } catch {
      loading.value = false
      return
    }
    const found = plugins.find(p => p.slug === props.name)
    if (!found) return notFound(route)
    all.value = plugins
    plugin.value = found
    document.title = `${found.title} - ${found.author}`
    if (/^https?:/.test(found.icon)) setFavicon(found.icon)
    const [aboutData, log] = await Promise.all([loadAbout(found.id), loadChangelog(found.id)])
    about.value = aboutData.html
    aboutLinks.value = aboutData.links
    aboutVideo.value = aboutData.video
    changelog.value = log
    if (!aboutData.html) tab.value = "changelog"
    loading.value = false
  }

  load()
</script>

<template>
  <Page :loading="loading">
    <div v-if="!loading && !plugin" class="message">Couldn't load this plugin right now. Try again in a moment.</div>
    <template v-if="plugin">
      <ProjectHero :section="{ text: 'Blockbench Plugins', to: '/plugins' }" :image="banner" :title="plugin.title" :subtitle="plugin.description" :author="plugin.author !== 'Ewan Howell' ? plugin.author : null">
        <template #background>
          <IconTiles v-if="/^https?:/.test(plugin.icon)" :icon="plugin.icon" :rows="14" :columns="32" />
        </template>
        <template #icon>
          <PluginIcon class="hero-icon" :icon="plugin.icon" />
        </template>
        <template #actions>
          <a v-if="plugin.variant !== 'desktop'" class="button-download hero-button" :href="`https://web.blockbench.net/?plugins=${plugin.id}`" target="_blank">
            <Icon name="open_in_new" />
            <span>Open in Blockbench Web</span>
          </a>
          <a class="hero-button" :class="plugin.variant === 'desktop' ? 'button-download' : 'button'" :href="`https://www.blockbench.net/plugins/${plugin.id}`" target="_blank">
            <Icon name="open_in_new" />
            <span>View on blockbench.net</span>
          </a>
        </template>
      </ProjectHero>
      <div class="container">
        <ProjectStats :stats="statList" />
        <div v-if="plugin.deprecation_note" id="deprecated">{{ plugin.deprecation_note }}</div>
        <div id="content">
          <div id="main">
            <Gallery v-if="gallery.length" :items="gallery" :group="`plugin-${plugin.id}`" />
            <section v-if="about || changelog.length">
              <div id="tab-bar">
                <button v-if="about" class="tab" :class="{ selected: tab === 'about' }" @click="tab = 'about'">About</button>
                <button v-if="changelog.length" class="tab" :class="{ selected: tab === 'changelog' }" @click="tab = 'changelog'">Changelog</button>
              </div>
              <div v-if="about" v-show="tab === 'about'" class="markdown" v-html="about"></div>
              <div v-if="changelog.length" v-show="tab === 'changelog'" id="changelog">
                <div v-for="change of changelog" class="change">
                  <div class="change-header">
                    <span class="change-version">{{ change.title }}</span>
                    <span v-if="change.date" class="change-date">{{ formatDate(change.date) }}</span>
                  </div>
                  <div v-for="category of change.categories" class="change-category">
                    <div class="change-category-title">{{ category.title }}</div>
                    <ul>
                      <li v-for="item of category.list" v-html="item"></li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </div>
          <aside v-if="tags.length || dependencies.length || dependents.length || aboutLinks.length || plugin.repository || plugin.bug_tracker" id="side">
            <div v-if="tags.length" class="panel">
              <h3>Tags</h3>
              <div class="tags">
                <Link v-for="tag of tags" class="tag" :to="tag.to">{{ tag.text }}</Link>
              </div>
            </div>
            <div v-if="dependencies.length" class="panel">
              <h3>Requires</h3>
              <div class="panel-list">
                <template v-for="dep of dependencies">
                  <a v-if="dep.external" class="related" :href="`https://www.blockbench.net/plugins/${dep.id}`" target="_blank"><Icon name="open_in_new" />{{ dep.title }}</a>
                  <Link v-else class="related" :to="`/plugins/${slug(dep.id)}`"><PluginIcon :icon="dep.icon" />{{ dep.title }}</Link>
                </template>
              </div>
            </div>
            <div v-if="dependents.length" class="panel">
              <h3>Add-ons</h3>
              <div class="panel-list">
                <Link v-for="dep of dependents" class="related" :to="`/plugins/${dep.slug}`"><PluginIcon :icon="dep.icon" />{{ dep.title }}</Link>
              </div>
            </div>
            <div v-if="aboutLinks.length || plugin.repository || plugin.bug_tracker" class="panel">
              <h3>Links</h3>
              <div class="panel-list">
                <a v-for="link of aboutLinks" class="related" :href="link.href" target="_blank"><i class="icon" :class="link.iconClass">{{ link.iconText }}</i>{{ link.text }}</a>
                <a v-if="plugin.repository" class="related" :href="plugin.repository" target="_blank"><Icon name="github" />Source code</a>
                <a v-if="plugin.bug_tracker" class="related" :href="plugin.bug_tracker" target="_blank"><Icon name="bug_report" />Report a bug</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </template>
  </Page>
</template>

<style lang="stylus" scoped>
  @import "../styles/buttons.styl"
  @import "../styles/project.styl"

  .message
    padding: 80px 20px
    color: #AAA
    font-size: 1.25em
    text-align: center

  .hero-icon
    filter: drop-shadow(0 4px 4px var(--color-text-shadow))

  .markdown
    --color-accent: #3E90FF
    --color-light: #F4F3FF
    --color-subtle_text: #848891
    --color-back: #181B1F
    --color-border: #101316

  #deprecated
    margin-top: 16px
    padding: 16px 20px
    background-color: var(--color-red-dark)
    font-weight: 700

  #tab-bar
    display: flex
    margin-bottom: 20px
    border-bottom: 2px solid var(--color-grey-light)

  .tab
    margin-bottom: -2px
    padding: 10px 20px
    border: none
    border-bottom: 3px solid transparent
    background: none
    color: #AAA
    font-family: inherit
    font-size: 1.1em
    font-weight: 700
    cursor: pointer
    user-select: none
    transition: color .15s, border-color .15s

    &:hover
      color: var(--color-text-white)

    &.selected
      color: var(--color-text-white)
      border-bottom-color: var(--color-accent)

  #changelog
    display: flex
    flex-direction: column
    gap: 12px

  .change
    padding: 16px 20px
    background-color: var(--color-grey)
    box-shadow: var(--box-shadow)

  .change-header
    display: flex
    align-items: baseline
    gap: 12px
    margin-bottom: 8px

  .change-version
    font-size: 1.2em
    font-weight: 700

  .change-date
    color: #999
    font-size: .9em

  .change-category-title
    margin-top: 8px
    color: #CCC
    font-size: .9em
    font-weight: 700

  .change ul
    margin: 4px 0 0
    padding-left: 22px
    color: #DDD
    line-height: 1.5em
    overflow-wrap: anywhere

    :deep(a)
      color: var(--color-link-blue)

    :deep(code)
      padding: 0 4px
      background-color: black
      font-family: Consolas, monospace
</style>
