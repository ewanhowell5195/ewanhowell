import path from "node:path"
import fs from "node:fs"
import { origin, renderPage, loadPlugins, listPages, resolvePage, minecraftSources, minecraftSubtitles, minecraftImages } from "./meta.js"

const template = fs.readFileSync("dist/index.html", "utf-8")

console.log("Generating open graph...")

const sitemap = []

for (const page of await listPages()) {
  const resolved = await resolvePage(page)
  if (!resolved) continue
  for (const [file, data] of Object.entries(resolved.assets)) {
    fs.mkdirSync(path.dirname(`dist/assets/images/${file}`), { recursive: true })
    fs.writeFileSync(`dist/assets/images/${file}`, data)
  }
  fs.mkdirSync(path.join("dist", page), { recursive: true })
  fs.writeFileSync(path.join("dist", page, "index.html"), renderPage(template, resolved.meta), "utf-8")
  sitemap.push(resolved.meta.canonical ?? "/")
  console.log(page)
}

fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}\n</urlset>\n`)

fs.writeFileSync("dist/assets/json/plugin-snapshot.json", JSON.stringify(await loadPlugins()))
fs.writeFileSync("dist/assets/json/minecraft-sources.json", JSON.stringify(minecraftSources()))
fs.writeFileSync("dist/assets/json/minecraft-subtitles.json", JSON.stringify(minecraftSubtitles()))
fs.writeFileSync("dist/assets/json/minecraft-images.json", JSON.stringify(minecraftImages()))

console.log("Generated open graph")
