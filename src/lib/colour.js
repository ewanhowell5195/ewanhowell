import { ref, watch, nextTick } from "vue"
import { onClickOutside } from "./outside.js"

const clamp = n => Math.max(0, Math.min(n, 1))

export function useColourPicker(colour, getDefault) {
  const container = ref()
  const popout = ref()
  const input = ref()
  const open = ref(false)
  const above = ref(false)
  const hue = ref(0)
  const saturation = ref(0)
  const value = ref(0)
  const inputText = ref("000000")

  function getHex() {
    return [5, 3, 1].map(n => {
      const k = (n + hue.value / 60) % 6
      return Math.round((value.value - value.value * saturation.value * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0")
    }).join("").toUpperCase()
  }

  function apply() {
    colour.value = inputText.value = getHex()
  }

  function drag(e, func) {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId)
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect()
    func(clamp((e.clientX - rect.left) / rect.width), clamp((e.clientY - rect.top) / rect.height))
    apply()
  }

  function moveArea(x, y) {
    saturation.value = x
    value.value = 1 - y
  }

  function moveHue(x) {
    hue.value = x * 360
  }

  function nudge(h, s, v) {
    hue.value = Math.max(0, Math.min(hue.value + h, 360))
    saturation.value = clamp(saturation.value + s)
    value.value = clamp(value.value + v)
    apply()
  }

  function onInput() {
    const hex = inputText.value.toUpperCase()
    if (!/^[0-9A-F]{6}$/.test(hex)) return
    const [r, g, b] = hex.match(/../g).map(e => parseInt(e, 16) / 255)
    const max = Math.max(r, g, b)
    const range = max - Math.min(r, g, b)
    value.value = max
    saturation.value = max ? range / max : 0
    if (range) hue.value = 60 * (max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4)
    colour.value = hex
  }

  function reset() {
    hue.value = saturation.value = value.value = 0
    if (colour.value) colour.value = getDefault()
    inputText.value = "000000"
  }

  async function toggle() {
    open.value = !open.value
    if (!open.value) return
    above.value = false
    await nextTick()
    const field = container.value.getBoundingClientRect()
    const height = popout.value.offsetHeight + 8
    above.value = field.bottom + height > window.innerHeight && field.top - height > 0
    input.value.focus({ preventScroll: true })
  }

  watch(colour, hex => {
    if (!hex) reset()
    else if (hex !== getHex()) {
      inputText.value = hex
      onInput()
    }
  }, { immediate: true })

  onClickOutside(container, () => open.value = false)

  return { container, popout, input, open, above, hue, saturation, value, inputText, drag, moveArea, moveHue, nudge, onInput, reset, toggle }
}
