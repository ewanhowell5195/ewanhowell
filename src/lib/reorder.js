import { ref, computed, nextTick } from "vue"

const DRAG_DISTANCE = 5
const EDGE = 90
const SCROLL_STEP = 12

export function useReorder(list, { box, handle, count, onMove }) {
  const drag = ref()

  const boxes = () => Array.from(list.value.querySelectorAll(box))

  function placeOf(i) {
    if (!drag.value) return i
    const { from, to } = drag.value
    if (i === from) return to
    if (from < i && i <= to) return i - 1
    if (to <= i && i < from) return i + 1
    return i
  }

  function offset(i) {
    if (!drag.value?.moving) return
    const { from, dx, dy, places } = drag.value
    const [x, y] = i === from ? [dx, dy] : [places[placeOf(i)].x - places[i].x, places[placeOf(i)].y - places[i].y]
    return { transform: `translate(${x}px, ${y}px)` }
  }

  function start(e, i) {
    drag.value = { from: i, to: i, x: e.clientX, y: e.clientY + scrollY, dx: 0, dy: 0, moving: false, places: boxes().map(box => ({ x: box.offsetLeft, y: box.offsetTop })) }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function move(e) {
    if (!drag.value) return
    const { from, x, y, moving, places } = drag.value
    const [dx, dy] = [e.clientX - x, e.clientY + scrollY - y]
    if (!moving && Math.hypot(dx, dy) < DRAG_DISTANCE) return
    const distances = places.map(place => Math.hypot(place.x - places[from].x - dx, place.y - places[from].y - dy))
    Object.assign(drag.value, { dx, dy, moving: true, to: distances.indexOf(Math.min(...distances)) })
    if (e.clientY < EDGE) scrollBy(0, -SCROLL_STEP)
    else if (e.clientY > innerHeight - EDGE) scrollBy(0, SCROLL_STEP)
  }

  function drop() {
    if (!drag.value) return
    const { from, to } = drag.value
    drag.value = null
    if (from !== to) onMove(from, to)
  }

  async function onKey(e, i) {
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    if (i + by < 0 || i + by >= count()) return
    onMove(i, i + by)
    await nextTick()
    const moved = boxes()[i + by]
    const target = handle ? moved.querySelector(handle) : moved
    target.focus()
  }

  return { placeOf, offset, start, move, drop, onKey, cancel: () => drag.value = null, dragging: computed(() => !!drag.value?.moving), isHeld: i => !!drag.value?.moving && drag.value.from === i }
}

export function moveItem(items, from, to) {
  const moved = items.toSpliced(from, 1)
  return moved.toSpliced(to, 0, items[from])
}
