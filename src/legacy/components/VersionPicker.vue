<script setup>
  import { ref, computed, onMounted, onBeforeUnmount } from "vue"
  import Icon from "./Icon.js"
  import { versionGroups } from "../lib/versions.js"

  const props = defineProps({ type: String, versions: Array, current: String })
  const emit = defineEmits(["select"])

  const picker = ref()
  const open = ref(false)

  const groups = computed(() => versionGroups(props.versions.slice(1)))

  function choose(version) {
    open.value = false
    if (version.id !== props.current) emit("select", version.id)
  }

  function close(e) {
    if (open.value && (e.key === "Escape" || e.type === "pointerdown" && !picker.value?.contains(e.target))) open.value = false
  }

  onMounted(() => {
    addEventListener("pointerdown", close)
    addEventListener("keydown", close)
  })
  onBeforeUnmount(() => {
    removeEventListener("pointerdown", close)
    removeEventListener("keydown", close)
  })
</script>

<template>
  <div class="version-picker" ref="picker">
    <button class="version-button" :class="{ open }" @click="open = !open">
      <span class="version-label">Version</span>
      <span class="version-value">{{ current === "all" ? "All" : current }}</span>
      <Icon name="expand_more" />
    </button>
    <div v-if="open" class="version-panel">
      <a class="version-option" :class="{ selected: current === 'all' }" :href="`/${type}/?version=all`" @click.prevent="choose(versions[0])">All versions<span class="count">{{ versions[0].count }}</span></a>
      <div v-for="group of groups" class="version-group">
        <div class="version-group-name">{{ group.name }}</div>
        <div class="version-group-options">
          <a v-for="version of group.versions" class="version-option" :class="{ selected: version.id === current }" :href="`/${type}/?version=${version.id}`" @click.prevent="choose(version)">{{ version.id }}<span class="count">{{ version.count }}</span></a>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="stylus" scoped>
  .version-picker
    position: relative
    display: flex

  .version-button
    display: flex
    align-items: center
    gap: 8px
    padding: 0 10px 0 16px
    min-height: var(--header-height)
    background-color: var(--color-green)
    border: none
    color: var(--color-text-white)
    font-family: inherit
    font-size: 1em
    cursor: pointer
    user-select: none
    transition: background-color .15s

    &:hover
      background-color: var(--color-green-light)

    &.open
      background-color: var(--color-green-dark)

      .icon
        transform: rotate(180deg)

    .icon
      transition: transform .15s

  .version-label
    color: #FFFFFFA0
    font-size: .8em
    text-transform: uppercase
    letter-spacing: 2px

  .version-value
    font-weight: 700
    text-shadow: var(--text-shadow)

  .version-panel
    position: absolute
    top: 100%
    right: 0
    z-index: 3
    width: 440px
    max-width: calc(100vw - 32px)
    max-height: 70vh
    overflow-y: auto
    padding: 12px
    display: flex
    flex-direction: column
    gap: 14px
    background-color: var(--color-green-dark)
    box-shadow: var(--box-shadow)

  .version-group-name
    font-size: .75em
    font-weight: 700
    text-transform: uppercase
    letter-spacing: 2px
    color: #FFFFFF90
    margin-bottom: 6px

  .version-group-options
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr))
    gap: 6px

  .version-option
    display: flex
    align-items: center
    justify-content: space-between
    gap: 6px
    padding: 7px 10px
    background-color: var(--color-green)
    color: var(--color-text-white)
    text-decoration: none
    user-select: none
    transition: background-color .15s

    &:hover
      background-color: var(--color-green-light)

    &.selected
      background-color: var(--color-accent)

    .count
      font-size: .75em
      opacity: .6

  @media only screen and (max-width: 768px)
    .version-label
      display: none
</style>
