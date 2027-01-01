import { ref } from "vue"
import { onClickOutside } from "./outside.js"

const MARGIN = 60

export function scrollToOption(list, option, centre) {
  if (!option) return
  const { offsetTop, offsetHeight } = option
  const { scrollTop, clientHeight } = list
  if (centre) list.scrollTop = offsetTop - (clientHeight - offsetHeight) / 2
  else if (offsetTop < scrollTop) list.scrollTop = offsetTop
  else if (offsetTop + offsetHeight > scrollTop + clientHeight) list.scrollTop = offsetTop + offsetHeight - clientHeight
}

export function runKey(e, actions) {
  const action = actions[e.key]
  if (!action) return
  e.preventDefault()
  e.stopPropagation()
  action()
}

export function closeOnEscape(open, close) {
  return e => open.value && runKey(e, { Escape: close })
}

export function usePopout(container, button) {
  const open = ref(false)
  const upwards = ref(false)
  const space = ref(0)

  function show() {
    const { top, bottom } = button.value.getBoundingClientRect()
    const above = top - MARGIN
    const below = innerHeight - bottom - MARGIN
    upwards.value = below < 330 && above > below
    space.value = upwards.value ? above : below
    open.value = true
  }

  function close() {
    open.value = false
    button.value.focus({ preventScroll: true })
  }

  function onFocusOut(e) {
    if (e.relatedTarget && !container.value.contains(e.relatedTarget)) open.value = false
  }

  onClickOutside(container, () => open.value = false)

  return { open, upwards, space, show, close, onEscape: closeOnEscape(open, close), onFocusOut }
}
