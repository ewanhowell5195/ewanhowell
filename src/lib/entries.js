export function listEntries(index) {
  return index.entries ?? index.categories.flatMap(category => category.entries)
}

export function entryLabel(index, entry) {
  return entry.tags ? index.tags[entry.tags[0]] : index.categories.find(category => category.entries.includes(entry)).name
}

export function entryFolder(entry) {
  return entry.type === "map" ? "maps" : "resourcepacks"
}

export function entryNoun(entry) {
  return entry.type === "map" ? "map" : "pack"
}
