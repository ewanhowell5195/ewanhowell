import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const sizes = [["thumbs", 800], ["thumbs/small", 320]]
let made = 0

for (const root of ["resourcepacks", "maps", "mods", "datapacks"].map(folder => `public/assets/images/${folder}`)) for (const id of await fs.promises.readdir(root)) {
  const source = path.join(root, id, "images")
  if (!fs.existsSync(source)) continue
  const images = (await fs.promises.readdir(source)).filter(file => file.endsWith(".webp"))
  const wanted = new Set(images.map(file => file.replace(/\.webp$/, ".avif")))
  for (const [folder, width] of sizes) {
    const target = path.join(root, id, folder)
    await fs.promises.mkdir(target, { recursive: true })
    for (const file of await fs.promises.readdir(target)) {
      if (file.endsWith(".avif") && !wanted.has(file)) await fs.promises.rm(path.join(target, file))
    }
    for (const file of images) {
      const out = path.join(target, file.replace(/\.webp$/, ".avif"))
      if (fs.existsSync(out)) continue
      await sharp(path.join(source, file)).resize({ width, withoutEnlargement: true }).avif({ quality: 55, effort: 4 }).toFile(out)
      made++
    }
  }
}

console.log(`made ${made} thumbnails`)
