<script setup>
  import { ref } from "vue"
  import { useRoute } from "vue-router"
  import Page from "../../components/Page.vue"
  import { silentNavigate } from "../../router.js"
  import { site } from "../../lib/site.js"
  import { fetchJSON } from "../../lib/utils.js"

  site.selected = null

  const route = useRoute()

  const loading = ref(true)
  const doc = ref()
  const selected = ref()

  const tabId = name => name.replace(/ /g, "-").toLowerCase()

  function selectTab(id) {
    selected.value = id
    window.scrollTo(0, 0)
    return silentNavigate({ path: "/cem/animation/", query: { tab: id } }, true)
  }

  function onDocClick(e) {
    const link = e.target.closest(".cem-doc-tab-link")
    if (link) selectTab(tabId(link.textContent))
  }

  async function load() {
    const data = await fetchJSON("cem_animation_doc")
    data.tabs.forEach(tab => tab.id = tabId(tab.name))
    doc.value = data
    selected.value = data.tabs[0].id
    const { tab } = route.query
    if (tab) {
      if (data.tabs.some(e => e.id === tab)) await selectTab(tab)
      else await silentNavigate("/cem/animation/", true)
    }
    loading.value = false
  }

  load()
</script>

<template>
  <Page :loading="loading">
    <div class="container">
      <h1>CEM Animation Documentation</h1>
      <p>Documentation for <a href="https://github.com/sp614x/optifine/blob/master/OptiFineDoc/doc/cem_animation.txt" target="_blank">OptiFine's CEM Animations</a></p>
      <div id="cem-doc-tabs">
        <div v-for="tab of doc?.tabs" :id="`cem-doc-tab-${tab.id}`" :class="{ selected: tab.id === selected }" @click="selectTab(tab.id)">{{ tab.name }}</div>
      </div>
      <div id="cem-doc-container">
        <div v-if="doc" id="cem-doc" @click="onDocClick">
          <div v-for="tab of doc.tabs" :id="`cem-doc-page-${tab.id}`" :class="{ selected: tab.id === selected }">
            <template v-for="element of tab.elements">
              <h2 v-if="element.type === 'heading'" v-html="element.text"></h2>
              <p v-else-if="element.type === 'text'" v-html="element.text"></p>
              <pre v-else-if="element.type === 'code'" v-html="element.text"></pre>
              <table v-else-if="element.type === 'table'" :class="{ 'cem-doc-table-list': element.tableType === 'list' }">
                <tr v-for="row of element.rows">
                  <td v-for="cell of row" v-html="cell"></td>
                </tr>
              </table>
              <img v-else-if="element.type === 'image'" :src="element.url" :width="element.width" :height="element.height">
            </template>
          </div>
          <hr>
          <p>{{ "Documentation version:   " }}<span class="version">v{{ doc.version }}</span>{{ "\nUpdated to:   " }}<span class="version">OptiFine {{ doc.optifineVersion }}</span></p>
        </div>
      </div>
    </div>
  </Page>
</template>

<style lang="stylus" scoped>
  .page
    --color-axis-x: #ff1242
    --color-axis-y: #23d400
    --color-axis-z: #0894ed

  .container
    max-width: calc(var(--content-width) + 40px)
    margin: 0 auto
    padding: 0 20px 40px

  h1
    margin: 0
    padding: 22px 0 0

  a
    color: var(--color-link-blue)

  #cem-doc
    padding: 16px
    background-color: var(--color-grey-light)

    > div
      display: none

    > div.selected
      display: block

    :deep(*)
      white-space: pre-wrap

    h2
      font-size: 25px

    > div > :first-child
      margin-top: -8px

    h2:not(:first-child)
      padding-top: 16px

    td:not(:last-child)
      padding-right: 16px

    :deep(code), pre
      background-color: var(--color-grey)
      padding: 0 4px
      border: 1px solid var(--color-grey-dark)
      user-select: text
      cursor: text
      font-family: Consolas, monospace

    pre
      margin-bottom: 16px

    img
      margin: 8px
      max-width: calc(100% - 16px)
      height: auto
      box-shadow: var(--box-shadow)

  #cem-doc-tabs
    display: flex
    gap: 2px
    border-bottom: 4px solid var(--color-grey-light)
    margin-top: 30px

    > div
      padding: 8px 16px
      cursor: pointer
      border-top: 2px solid transparent
      background-color: var(--color-grey)
      user-select: none

    > div.selected
      background-color: var(--color-grey-light)
      border-top-color: var(--color-red)
      cursor: default

  .cem-doc-table-list td:first-child
    font-weight: 600
    white-space: nowrap !important
    display: list-item
    list-style: inside
    font-family: Consolas, monospace

  :deep(.cem-doc-tab-link)
    text-decoration: underline
    cursor: pointer
    color: var(--color-link-blue)

  :deep(.cem-doc-display-web)
    display: none

  .version
    font-family: Consolas, monospace
</style>
