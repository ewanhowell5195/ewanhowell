import fs from "node:fs"
import { entryFolder } from "../src/legacy/lib/entries.js"

const listing = JSON.parse(fs.readFileSync("public/assets/json/minecraft.json", "utf8"))
const errors = []

for (const entry of listing.entries) {
  const data = JSON.parse(fs.readFileSync(`public/assets/json/${entryFolder(entry)}/${entry.id}.json`, "utf8"))
  const level = data.requirements ? data.requirements.level : undefined
  if (entry.requirements !== level) errors.push(`${entry.id}: listing says ${entry.requirements ?? "none"}, project file says ${level ?? "none"}`)
  const cover = fs.existsSync(`public/assets/images/${entryFolder(entry)}/${entry.id}/cover.jpg`)
  if (Boolean(entry.cover) !== cover) errors.push(`${entry.id}: listing says cover ${Boolean(entry.cover)}, cover.jpg ${cover ? "exists" : "is missing"}`)
}

if (errors.length) {
  console.error(`listing is out of sync:\n${errors.join("\n")}`)
  process.exit(1)
}
