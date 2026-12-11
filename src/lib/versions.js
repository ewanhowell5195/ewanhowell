export function versionGroups(versions) {
  const groups = []
  for (const version of versions) {
    const parts = version.id.split(".")
    const name = parts[0] === "1" ? parts.slice(0, 2).join(".") : parts[0]
    if (groups.at(-1)?.name === name) groups.at(-1).versions.push(version)
    else groups.push({ name, versions: [version] })
  }
  const merged = []
  for (const group of groups) {
    const last = merged.at(-1)
    if (group.versions.length === 1 && last?.older) last.versions.push(group.versions[0])
    else if (group.versions.length === 1 && merged.length) merged.push({ name: "Older", versions: group.versions, older: true })
    else merged.push(group)
  }
  return merged
}
