<script setup>
  import { ref } from "vue"
  import Icon from "./Icon.js"
  import Modal from "./Modal.vue"

  defineProps({ name: String, downloads: Array })
  const emit = defineEmits(["close"])

  const platforms = {
    modrinth: "Modrinth",
    curseforge: "CurseForge",
    mediafire: "MediaFire",
    planetminecraft: "Planet Minecraft"
  }

  const tab = ref("download")

  function links(download) {
    return Object.keys(platforms).filter(platform => download[platform]).map(platform => ({ platform, name: platforms[platform], url: download[platform] }))
  }

  function href(url) {
    return tab.value === "download" ? `http://adfoc.us/serve/sitelinks/?id=546537&url=${url}` : url
  }
</script>

<template>
  <Modal :title="`Download ${name}`" @close="emit('close')">
    <div class="picker-tabs">
      <button class="picker-tab" :class="{ selected: tab === 'download' }" @click="tab = 'download'">Download</button>
      <button class="picker-tab" :class="{ selected: tab === 'mirrors' }" @click="tab = 'mirrors'">Mirrors</button>
    </div>
    <div class="picker-body">
      <p v-if="tab === 'mirrors'" class="picker-hint">Mirrors skip the ad page and go straight to the platform. If you can, please use the <a href="#" @click.prevent="tab = 'download'">Download</a> links instead, they help support me!</p>
      <div v-for="download of downloads" class="picker-group">
        <div v-if="download.name" class="picker-group-name">{{ download.name }}</div>
        <div class="picker-links">
          <a v-for="link of links(download)" class="picker-link" :class="link.platform" :href="href(link.url)" target="_blank" @click="emit('close')">
            <span class="picker-platform" :style="{ '--logo': `url('/assets/images/platforms/${link.platform}.svg')` }"></span>
            <span class="picker-name">{{ link.name }}</span>
            <Icon :name="tab === 'download' ? 'download' : 'open_in_new'" />
          </a>
        </div>
      </div>
    </div>
  </Modal>
</template>

<style lang="stylus" scoped>
  .picker-tabs
    display: flex
    margin: 12px 20px 0
    border-bottom: 2px solid var(--color-grey-light)

  .picker-tab
    margin-bottom: -2px
    padding: 8px 14px
    border: none
    border-bottom: 3px solid transparent
    background: none
    color: #AAA
    font-family: inherit
    font-size: 1em
    font-weight: 700
    cursor: pointer
    user-select: none
    transition: color .15s, border-color .15s

    &:hover
      color: var(--color-text-white)

    &.selected
      color: var(--color-text-white)
      border-bottom-color: var(--color-accent)

  .picker-body
    display: flex
    flex-direction: column
    gap: 16px
    padding: 16px 20px 20px

  .picker-hint
    margin: 0
    font-size: .85em
    line-height: 1.5
    color: #AAA

    a
      color: var(--color-text-white)

  .picker-platform
    width: 24px
    height: 24px
    flex-shrink: 0
    background-color: currentColor
    mask: var(--logo) center / contain no-repeat
    filter: drop-shadow(var(--text-shadow))

  .picker-name
    flex: 1

  .picker-group-name
    margin-bottom: 8px
    font-size: .75em
    font-weight: 700
    letter-spacing: 2px
    text-transform: uppercase
    opacity: .6

  .picker-links
    display: flex
    flex-direction: column
    gap: 8px

  .picker-link
    display: flex
    align-items: center
    gap: 12px
    padding: 12px 14px
    background-color: var(--color-grey-lighter)
    color: white
    font-weight: 700
    letter-spacing: 1px
    text-decoration: none
    text-shadow: var(--text-shadow)
    box-shadow: 0 6px 4px #0004
    user-select: none
    transition: filter .15s

    &:hover
      filter: brightness(1.15)

    &.modrinth
      background-color: #00AF5C

    &.curseforge
      background-color: #F16436

    &.mediafire
      background-color: #1299F3

    &.planetminecraft
      background-color: #3C8527

    .icon
      font-size: 24px
</style>
