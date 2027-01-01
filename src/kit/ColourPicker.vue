<script setup>
  import Icon from "../components/Icon.js"
  import { useColourPicker } from "../lib/colour.js"
  import { closeOnEscape } from "../lib/popout.js"
  import Field from "./Field.vue"

  const props = defineProps({ label: String, help: String, error: String, ariaLabel: String, invalid: Boolean, default: { type: String, default: null }, placeholder: { type: String, default: "Choose a colour" }, disabled: Boolean })

  const colour = defineModel({ type: String })

  const { container, popout, input, open, above, hue, saturation, value, inputText, drag, moveArea, moveHue, nudge, onInput, reset, toggle } = useColourPicker(colour, () => props.default)

  function clear() {
    reset()
    input.value.focus()
  }

  defineExpose({ show: toggle })

  const onEscape = closeOnEscape(open, () => {
    open.value = false
    container.value.querySelector(".control").focus()
  })
</script>

<template>
  <Field :label="label" :help="help" :error="error" v-slot="{ id }">
    <div class="colour-picker" ref="container" @keydown.esc="onEscape">
      <button :id="id" type="button" class="control" :class="{ open, invalid: invalid || error, disabled }" :disabled="disabled" aria-haspopup="dialog" :aria-expanded="open" :aria-label="ariaLabel && `${ariaLabel}: ${colour ? `#${colour}` : placeholder}`" @click="toggle">
        <i class="swatch" :class="{ empty: !colour }" :style="{ backgroundColor: colour && `#${colour}` }"></i>
        <span class="value" :class="{ empty: !colour }">{{ colour ? `#${colour}` : placeholder }}</span>
        <Icon class="chevron" name="expand_more" />
      </button>
      <div v-show="open" class="popout ui-level-3" :class="{ above }" ref="popout" role="dialog" aria-label="Colour">
        <div class="area" tabindex="0" role="slider" aria-label="Saturation and brightness" :aria-valuetext="`#${inputText}`" :style="{ backgroundColor: `hsl(${hue}, 100%, 50%)` }" @pointerdown="drag($event, moveArea)" @pointermove="drag($event, moveArea)" @keydown.left.prevent="nudge(0, -.02, 0)" @keydown.right.prevent="nudge(0, .02, 0)" @keydown.up.prevent="nudge(0, 0, .02)" @keydown.down.prevent="nudge(0, 0, -.02)">
          <i :style="{ left: `${saturation * 100}%`, top: `${100 - value * 100}%`, backgroundColor: `#${inputText}` }"></i>
        </div>
        <div class="hue" tabindex="0" role="slider" aria-label="Hue" aria-valuemin="0" aria-valuemax="360" :aria-valuenow="Math.round(hue)" @pointerdown="drag($event, moveHue)" @pointermove="drag($event, moveHue)" @keydown.left.prevent="nudge(-4, 0, 0)" @keydown.right.prevent="nudge(4, 0, 0)">
          <i :style="{ left: `${hue / 3.6}%` }"></i>
        </div>
        <div class="row">
          <label class="control hex">
            <span>#</span>
            <input v-model="inputText" ref="input" maxlength="6" spellcheck="false" aria-label="Hex colour" @input="onInput">
          </label>
          <button v-if="colour && colour !== props.default" type="button" class="reset" @click="clear">{{ props.default ? "Reset" : "Clear" }}</button>
        </div>
      </div>
    </div>
  </Field>
</template>

<style lang="stylus" scoped>
  @import "./control.styl"
  @import "./menu.styl"

  .colour-picker
    position: relative

  button.control
    menu-trigger()

  .swatch
    flex: none
    width: 18px
    height: 18px
    border-radius: var(--ui-radius-check)
    box-shadow: inset 0 0 0 1px var(--ui-line-control)

    &.empty
      background: linear-gradient(135deg, transparent calc(50% - 1px), var(--ui-text-faint) calc(50% - 1px), var(--ui-text-faint) calc(50% + 1px), transparent calc(50% + 1px))

  .value
    flex: 1
    min-width: 0
    font: var(--ui-type-code)
    font-size: 13px

    &.empty
      color: var(--ui-text-faint)
      font: var(--ui-type-body)

  .popout
    position: absolute
    top: calc(100% + var(--ui-space-2))
    left: 0
    z-index: 20
    width: 244px
    max-width: unquote("max(100%, 200px)")
    padding: var(--ui-space-3)
    raised()
    border-radius: var(--ui-radius-panel)

    &.above
      top: auto
      bottom: calc(100% + var(--ui-space-2))

  .area, .hue
    position: relative
    outline: none
    cursor: crosshair
    user-select: none
    touch-action: none

    i
      position: absolute
      border: 2px solid #FFF
      border-radius: 50%
      box-shadow: 0 1px 4px rgba(0, 0, 0, .5)
      transform: translate(-50%, -50%)
      pointer-events: none

    &:focus-visible i
      focus-ring()

  .area
    height: 140px
    border-radius: var(--ui-radius)
    background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #FFF, transparent)

    i
      width: 14px
      height: 14px

  .hue
    height: 10px
    margin-top: var(--ui-space-4)
    border-radius: var(--ui-radius-round)
    background: linear-gradient(to right, #F00 0%, #FF0 17%, #0F0 33%, #0FF 50%, #00F 67%, #F0F 83%, #F00 100%)
    cursor: pointer

    i
      top: 50%
      width: 18px
      height: 18px
      border: none
      background-color: #FFF

  .row
    display: flex
    align-items: center
    gap: var(--ui-space-2)
    margin-top: var(--ui-space-4)

  .hex
    flex: 1
    width: auto
    min-width: 0
    min-height: var(--ui-control-small)
    padding: 0 var(--ui-space-3)
    gap: var(--ui-space-1)
    cursor: text

    span
      color: var(--ui-text-faint)
      font: var(--ui-type-code)
      font-size: 13px

    input
      flex: 1
      min-width: 0
      height: calc(var(--ui-control-small) - 2px)
      padding: 0
      border: none
      outline: none
      background: none
      color: inherit
      font: var(--ui-type-code)
      font-size: 13px
      text-transform: uppercase

  .reset
    flex: none
    height: var(--ui-control-small)
    padding: 0 var(--ui-space-3)
    border: none
    border-radius: var(--ui-radius)
    background-color: var(--ui-button)
    color: var(--ui-text)
    font: var(--ui-type-strong)
    font-size: 13px
    cursor: pointer
    user-select: none
    transition: background-color var(--ui-speed)

    &:hover
      background-color: var(--ui-button-hover)

    &:active
      background-color: var(--ui-button-active)
</style>
