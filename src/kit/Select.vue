<script setup>
  import { ref, computed, watch, nextTick } from "vue"
  import Icon from "../components/Icon.js"
  import { runKey, scrollToOption, usePopout } from "../lib/popout.js"
  import Field from "./Field.vue"
  import { toItems } from "./options.js"

  const props = defineProps({ id: String, options: Array, label: String, ariaLabel: String, help: String, error: String, invalid: Boolean, prefix: String, placeholder: String, default: String, searchable: Boolean, custom: Boolean, maxlength: Number, empty: { type: String, default: "Nothing matched your search" }, disabled: Boolean })

  const value = defineModel()

  const root = ref()
  const button = ref()
  const search = ref()
  const list = ref()
  const query = ref("")
  const active = ref(0)

  const { open, upwards, space, show: openMenu, close, onFocusOut } = usePopout(root, button)

  const items = computed(() => toItems(props.options))
  const selected = computed(() => items.value.find(item => item.value === value.value))
  const text = computed(() => selected.value?.label ?? (value.value || props.placeholder))
  const filtered = computed(() => props.searchable || props.custom)
  const height = computed(() => Math.max(116, Math.min(280, space.value - (filtered.value ? 50 : 8))))
  const shown = computed(() => {
    const wanted = query.value.toLowerCase().trim()
    const matches = items.value.filter(item => wanted || !item.searchOnly || item.value === value.value).map(item => ({ item, index: item.label.toLowerCase().indexOf(wanted) })).filter(match => match.index !== -1)
    const found = matches.sort((a, b) => (a.index > 0) - (b.index > 0)).map(match => match.item)
    const typed = query.value.trim()
    if (!props.custom || !typed || items.value.some(item => item.label.toLowerCase() === wanted)) return found
    return found.concat({ value: typed, label: `Use "${typed}"`, typed: true })
  })

  async function show() {
    query.value = ""
    active.value = Math.max(0, shown.value.indexOf(selected.value))
    openMenu()
    await nextTick()
    const target = filtered.value ? search.value : list.value
    target.focus({ preventScroll: true })
    scrollToOption(list.value, list.value.children[active.value], true)
  }

  function pick(item) {
    if (!item) return
    value.value = item.value
    close()
  }

  async function move(step) {
    active.value = Math.max(0, Math.min(active.value + step, shown.value.length - 1))
    await nextTick()
    scrollToOption(list.value, list.value.children[active.value])
  }

  function onKey(e) {
    runKey(e, {
      ArrowDown: () => move(1),
      ArrowUp: () => move(-1),
      Enter: () => pick(shown.value[active.value]),
      Escape: close
    })
  }

  watch(filtered, () => open.value && show())
</script>

<template>
  <Field :label="label" :help="help" :error="error" v-slot="field">
    <div class="select" ref="root" @focusout="onFocusOut">
      <button :id="id ?? field.id" ref="button" type="button" class="control" :class="{ open, invalid: invalid || error, disabled }" :disabled="disabled" aria-haspopup="listbox" :aria-expanded="open" :aria-label="ariaLabel && `${ariaLabel}: ${text}`" @click="open ? close() : show()" @keydown.down.prevent="show" @keydown.up.prevent="show">
        <span v-if="prefix" class="prefix">{{ prefix }}</span>
        <i v-if="selected?.colour" class="dot" :style="{ backgroundColor: selected.colour }"></i>
        <span class="value" :class="{ empty: !value }">{{ text }}</span>
        <Icon class="chevron" name="expand_more" />
      </button>
      <div v-if="open" class="menu ui-level-3" :class="{ above: upwards }" @keydown="onKey">
        <label v-if="filtered" class="filter">
          <Icon name="search" />
          <input v-model="query" ref="search" :placeholder="custom ? 'Search or type your own...' : 'Search...'" :maxlength="maxlength" spellcheck="false" autocomplete="off" @input="active = 0">
        </label>
        <div class="options" ref="list" role="listbox" tabindex="-1" :style="{ maxHeight: `${height}px` }">
          <div v-for="(item, index) in shown" :key="item.typed ? 'typed' : item.value" class="option" :class="{ active: index === active, selected: item === selected }" role="option" :aria-selected="item === selected" @click="pick(item)" @pointermove="active = index">
            <span v-if="prefix" class="prefix">{{ prefix }}</span>
            <i v-if="item.colour" class="dot" :style="{ backgroundColor: item.colour }"></i>
            <span class="text">{{ item.label }}<small v-if="item.description">{{ item.description }}</small></span>
            <span v-if="item.detail" class="detail">{{ item.detail }}</span>
            <span v-if="props.default !== undefined && item.value === props.default" class="detail">Default</span>
            <Icon v-if="item === selected" name="check" />
          </div>
        </div>
        <div v-if="!shown.length" class="none">{{ empty }}</div>
      </div>
    </div>
  </Field>
</template>

<style lang="stylus" scoped>
  @import "./control.styl"
  @import "./menu.styl"

  .select
    position: relative

  .control
    menu-trigger()

  .prefix
    margin-right: calc(var(--ui-space-1) * -1)
    color: var(--ui-text-muted)

  .value
    menu-value()

  .menu
    popover()

  .filter
    menu-filter()

  .options
    menu-options()

  .option
    menu-option()

    svg
      width: 18px
      height: 18px
      flex: none
      fill: var(--ui-accent-text)

  .dot
    flex: none
    width: 10px
    height: 10px
    border-radius: 50%

  .text
    flex: 1
    min-width: 0
    overflow-wrap: anywhere

  small
    display: block
    font: var(--ui-type-small)
    font-size: 13px
    color: var(--ui-text-muted)

  .detail
    max-width: 45%
    overflow: hidden
    text-overflow: ellipsis
    white-space: nowrap
    font: var(--ui-type-small)
    color: var(--ui-text-faint)

  .none
    menu-empty()
</style>
