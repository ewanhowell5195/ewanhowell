export function listEntries(index) {
  return index.entries ?? index.categories.flatMap(category => category.entries)
}

export function entryLabel(index, entry) {
  return entry.tags ? index.tags[entry.tags[0]] : index.categories.find(category => category.entries.includes(entry)).name
}

const folders = { map: "maps", mod: "mods", datapack: "datapacks" }

export function entryFolder(entry) {
  return folders[entry.type] ?? "resourcepacks"
}

export function entryNoun(entry) {
  return entry.type ?? "pack"
}
