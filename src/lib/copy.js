import { onBeforeUnmount, ref } from "vue"

export function useCopy() {
  const copied = ref()
  let timer

  async function copy(text) {
    await navigator.clipboard.writeText(text)
    copied.value = text
    clearTimeout(timer)
    timer = setTimeout(() => copied.value = undefined, 1500)
  }

  onBeforeUnmount(() => clearTimeout(timer))

  return { copied, copy }
}
