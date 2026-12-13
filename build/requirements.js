import fs from "node:fs"
import { entryFolder } from "../src/lib/entries.js"

const listing = JSON.parse(fs.readFileSync("public/assets/json/minecraft.json", "utf8"))
const errors = []

for (const entry of listing.entries) {
  const data = JSON.parse(fs.readFileSync(`public/assets/json/${entryFolder(entry)}/${entry.id}.json`, "utf8"))
  const level = data.requirements ? data.requirements.level : undefined
  if (entry.requirements !== level) errors.push(`${entry.id}: listing says ${entry.requirements ?? "none"}, project file says ${level ?? "none"}`)
}

if (errors.length) {
  console.error(`requirements are out of sync:\n${errors.join("\n")}`)
  process.exit(1)
}
