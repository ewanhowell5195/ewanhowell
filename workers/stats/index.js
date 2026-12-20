const headers = { "user-agent": "ewanhowell.com stats (github.com/ewanhowell5195/ewanhowell)" }
const keep = 35
// Workers Free allows 50 external requests per run
const requestLimit = 48

let requests = 0

async function getJSON(url) {
  requests++
  const r = await fetch(url, { headers })
  if (!r.ok) throw new Error(`${url} returned ${r.status}`)
  return r.json()
}

function modrinthProject(project) {
  return { downloads: project.downloads, published: project.published, versions: project.versions }
}

async function refreshCurseforge(paths, stored) {
  const curseforge = Object.fromEntries(paths.map(path => [path, stored[path] ?? { checked: 0 }]))
  const due = paths.toSorted((a, b) => curseforge[a].checked - curseforge[b].checked).slice(0, Math.max(0, requestLimit - requests))
  await Promise.all(due.map(async path => {
    try {
      const project = await getJSON(`https://api.cfwidget.com/${path}`)
      curseforge[path] = { downloads: project.downloads.total, published: project.created_at, updated: project.files.map(file => file.uploaded_at).sort().at(-1) }
    } catch (err) {
      console.error(err.message)
    }
    curseforge[path].checked = Date.now()
  }))
  return curseforge
}

async function collect(site, stored) {
  requests = 0
  const sources = await getJSON(`${site}/assets/json/minecraft-sources.json`)
  const slugs = Array.from(new Set(Object.values(sources).flatMap(source => source.modrinth)))
  const modrinth = {}
  for (const project of await getJSON(`https://api.modrinth.com/v2/projects?ids=${encodeURIComponent(JSON.stringify(slugs))}`)) {
    modrinth[project.slug] = modrinth[project.id] = modrinthProject(project)
  }
  for (const slug of slugs.filter(slug => !(slug in modrinth))) {
    try {
      modrinth[slug] = modrinthProject(await getJSON(`https://api.modrinth.com/v2/project/${slug}`))
    } catch (err) {
      console.error(err.message)
    }
  }
  const versionIds = Array.from(new Set(Object.values(modrinth).flatMap(project => project.versions)))
  const uploaded = {}
  for (let i = 0; i < versionIds.length; i += 100) {
    for (const version of await getJSON(`https://api.modrinth.com/v2/versions?ids=${encodeURIComponent(JSON.stringify(versionIds.slice(i, i + 100)))}`)) {
      uploaded[version.id] = version.date_published
    }
  }
  for (const project of Object.values(modrinth)) {
    project.updated = project.versions.map(id => uploaded[id]).filter(Boolean).sort().at(-1)
  }
  const paths = Array.from(new Set(Object.values(sources).flatMap(source => source.curseforge)))
  const curseforge = await refreshCurseforge(paths, stored)
  const counts = {}
  const keys = {}
  const dates = {}
  for (const [id, source] of Object.entries(sources)) {
    const found = source.modrinth.map(slug => [`modrinth:${slug}`, modrinth[slug]]).concat(source.curseforge.map(path => [`curseforge:${path}`, curseforge[path]])).filter(([, project]) => project?.downloads !== undefined)
    if (!found.length) continue
    for (const [key, project] of found) counts[key] = project.downloads
    keys[id] = found.map(([key]) => key)
    const projects = found.map(([, project]) => project)
    dates[id] = {
      published: projects.map(project => project.published).filter(Boolean).sort()[0] ?? null,
      updated: projects.map(project => project.updated).filter(Boolean).sort().at(-1) ?? null
    }
  }
  return { counts, keys, dates, curseforge }
}

function since(history, id, total, days) {
  const dates = Object.keys(history).sort()
  const cutoff = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)
  if (dates[0] > cutoff) return null
  const from = dates.find(date => date >= cutoff && history[date][id] !== undefined)
  if (!from || from === dates.at(-1)) return null
  return Math.max(0, total - history[from][id])
}

async function update(env) {
  const { counts, keys, dates, curseforge } = await collect(env.SITE, await env.STATS.get("curseforge", "json") ?? {})
  const history = await env.STATS.get("history", "json") ?? {}
  const today = new Date().toISOString().slice(0, 10)
  history[today] = Object.assign(history[today] ?? {}, counts)
  for (const date of Object.keys(history).sort().slice(0, -keep)) delete history[date]
  const packs = {}
  for (const [id, sourceKeys] of Object.entries(keys)) {
    const total = sourceKeys.reduce((sum, key) => sum + counts[key], 0)
    const months = sourceKeys.map(key => since(history, key, counts[key], 30)).filter(month => month !== null)
    packs[id] = Object.assign({ total, month: months.length ? months.reduce((sum, month) => sum + month, 0) : null }, dates[id])
  }
  await env.STATS.put("curseforge", JSON.stringify(curseforge))
  await env.STATS.put("history", JSON.stringify(history))
  await env.STATS.put("resourcepacks", JSON.stringify({ updated: new Date().toISOString(), packs }))
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(update(env))
  },
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname !== "/api/stats/minecraft") return new Response("Not found", { status: 404 })
    const stats = await env.STATS.get("resourcepacks")
    if (!stats) return new Response("No stats yet", { status: 503 })
    return new Response(stats, {
      headers: {
        "content-type": "application/json",
        "cache-control": "public, max-age=3600",
        "access-control-allow-origin": "*"
      }
    })
  }
}
