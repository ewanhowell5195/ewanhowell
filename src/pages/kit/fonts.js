import { onMounted, onBeforeUnmount } from "vue"

export function useDevFonts() {
  let fonts

  onMounted(() => {
    fonts = document.createElement("link")
    fonts.rel = "stylesheet"
    fonts.href = "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
    document.head.append(fonts)
  })

  onBeforeUnmount(() => fonts.remove())
}
