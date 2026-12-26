function makeCanvas(width, height) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}

async function pixels(blob) {
  const bitmap = await createImageBitmap(blob)
  const ctx = makeCanvas(bitmap.width, bitmap.height).getContext("2d", { willReadFrequently: true })
  ctx.drawImage(bitmap, 0, 0)
  return ctx.getImageData(0, 0, bitmap.width, bitmap.height)
}

function encode(image, type, quality) {
  const canvas = makeCanvas(image.width, image.height)
  canvas.getContext("2d").putImageData(image, 0, 0)
  return new Promise(resolve => canvas.toBlob(resolve, type, quality))
}

function lanczos(x) {
  if (x === 0) return 1
  if (Math.abs(x) >= 3) return 0
  const p = Math.PI * x
  return 3 * Math.sin(p) * Math.sin(p / 3) / (p * p)
}

function resizeAxis(src, width, height, target, vertical) {
  const length = vertical ? height : width
  const other = vertical ? width : height
  const outWidth = vertical ? width : target
  const out = new Float32Array(target * other * 4)
  const ratio = length / target
  const scale = Math.max(ratio, 1)
  for (let i = 0; i < target; i++) {
    const centre = (i + 0.5) * ratio
    const start = Math.max(0, Math.floor(centre - 3 * scale))
    const end = Math.min(length, Math.ceil(centre + 3 * scale))
    const weights = []
    let sum = 0
    for (let k = start; k < end; k++) {
      const w = lanczos((k + 0.5 - centre) / scale)
      weights.push(w)
      sum += w
    }
    for (let j = 0; j < other; j++) {
      const o = (vertical ? i * outWidth + j : j * outWidth + i) * 4
      for (let k = start; k < end; k++) {
        const s = (vertical ? k * width + j : j * width + k) * 4
        const w = weights[k - start] / sum
        out[o] += src[s] * w
        out[o + 1] += src[s + 1] * w
        out[o + 2] += src[s + 2] * w
        out[o + 3] += src[s + 3] * w
      }
    }
  }
  return out
}

function resize(image, width, height) {
  const src = Float32Array.from(image.data)
  for (let i = 0; i < src.length; i += 4) for (let c = 0; c < 3; c++) src[i + c] *= src[i + 3] / 255
  const out = resizeAxis(resizeAxis(src, image.width, image.height, height, true), image.width, height, width, false)
  for (let i = 0; i < out.length; i += 4) for (let c = 0; c < 3; c++) out[i + c] = out[i + 3] > 0 ? out[i + c] * 255 / out[i + 3] : 0
  return new ImageData(Uint8ClampedArray.from(out), width, height)
}

async function modrinthIcon(blob) {
  if (blob.type === "image/gif") return blob
  let image = await pixels(await encode(await pixels(blob), "image/webp", 0.75))
  const aspect = image.width / image.height
  if (image.width > 96) image = resize(image, 96, Math.round(96 / aspect))
  if (aspect < 1) {
    const cropped = makeCanvas(image.width, image.width).getContext("2d")
    cropped.putImageData(image, 0, -Math.floor((image.height - image.width) / 2))
    image = cropped.getImageData(0, 0, image.width, image.width)
  }
  const processed = await encode(image, "image/webp", 1)
  return processed.size < blob.size ? processed : blob
}

function modrinthColour(image) {
  const scale = 256 / Math.max(image.width, image.height)
  const bins = new Map()
  for (let y = 128; y < 192; y++) for (let x = 128; x < 192; x++) {
    const sx = Math.floor((x + 0.5) / scale)
    const sy = Math.floor((y + 0.5) / scale)
    if (sx >= image.width || sy >= image.height) continue
    const i = (sy * image.width + sx) * 4
    const [r, g, b] = image.data.subarray(i, i + 3)
    if (r > 250 && g > 250 && b > 250) continue
    const key = (r >> 4) << 8 | (g >> 4) << 4 | b >> 4
    const bin = bins.get(key) || [0, 0, 0, 0]
    bins.set(key, [bin[0] + 1, bin[1] + r, bin[2] + g, bin[3] + b])
  }
  const [n, r, g, b] = Array.from(bins.values()).sort((a, b) => b[0] - a[0])[0] || [1, 0, 0, 0]
  return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`
}

export async function readIcon(blob) {
  const image = await pixels(blob)
  return {
    original: URL.createObjectURL(blob),
    modrinth: URL.createObjectURL(await modrinthIcon(blob)),
    colour: modrinthColour(image)
  }
}

function rowCost(columns, width, gap) {
  const natural = columns.reduce((sum, e) => sum + e.w, 0)
  const room = width - gap * (columns.length - 1)
  if (natural > room) return Infinity
  const h = Math.max(...columns.map(e => e.h))
  let cost = 0
  for (const column of columns) {
    const w = column.w * room / natural
    const extra = (h - column.h) / column.cards.length
    for (const card of column.cards) cost += (w * (card.h + extra)) ** 2 / (card.w * card.h)
  }
  return cost
}

function placeRow({ columns }, top, width, gap) {
  const natural = columns.reduce((sum, e) => sum + e.w, 0)
  const room = width - gap * (columns.length - 1)
  const height = Math.max(...columns.map(e => e.h))
  const boxes = []
  let x = 0
  for (const column of columns) {
    const w = column === columns.at(-1) ? width - x : Math.round(column.w * room / natural)
    const extra = (height - column.h) / column.cards.length
    let y = 0
    for (const card of column.cards) {
      const bottom = card === column.cards.at(-1) ? height : Math.round(y + card.h + extra)
      boxes.push({ card, x, y: top + y, w, h: bottom - y })
      y = bottom + gap
    }
    x += w + gap
  }
  return { boxes, height }
}

function bestRows(cards, width, gap) {
  const all = 2 ** cards.length - 1
  const columns = []
  for (let mask = 1; mask <= all; mask++) {
    const picked = cards.filter((_, i) => mask & 1 << i)
    columns[mask] = { cards: picked, w: Math.max(...picked.map(e => e.w)), h: picked.reduce((sum, e) => sum + e.h + gap, -gap) }
  }

  function bestRow(rest, chosen, used) {
    if (!rest) return { columns: chosen, cost: rowCost(chosen, width, gap) }
    const first = rest & -rest
    let best = { cost: Infinity }
    for (let part = rest; part; part = part - 1 & rest) {
      if (!(part & first) || used + columns[part].w > width) continue
      const row = bestRow(rest ^ part, chosen.concat(columns[part]), used + columns[part].w + gap)
      if (row.cost < best.cost) best = row
    }
    return best
  }

  const rows = []
  const best = [{ cost: 0, rows: [] }]
  for (let mask = 1; mask <= all; mask++) {
    rows[mask] = bestRow(mask, [], 0)
    best[mask] = { cost: Infinity }
    const first = mask & -mask
    for (let part = mask; part; part = part - 1 & mask) {
      if (!(part & first)) continue
      const rest = best[mask ^ part]
      const cost = rows[part].cost + rest.cost
      if (cost < best[mask].cost) best[mask] = { cost, rows: [rows[part]].concat(rest.rows) }
    }
  }
  return best[all]
}

export function arrange(cards, width, gap) {
  cards = cards.map(e => ({ ...e, w: Math.min(e.w, width) }))
  const narrowest = Math.max(...cards.map(e => e.w))
  let best
  for (let w = width; w >= narrowest; w = w > narrowest ? Math.max(narrowest, w - 40) : 0) {
    const { rows, cost } = bestRows(cards, w, gap)
    const boxes = []
    let y = 0
    for (const row of rows) {
      const placed = placeRow(row, y, w, gap)
      boxes.push(...placed.boxes)
      y += placed.height + gap
    }
    const height = y - gap
    const score = cost * height ** 0.7
    if (!best || score < best.score) best = { boxes, height, width: w, score }
  }
  return best
}
