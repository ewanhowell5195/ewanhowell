import { h } from "vue"
import library from "./icons.js"

function parseIcon(svg) {
  const [, viewBox] = svg.match(/viewBox="([^"]+)"/)
  return { viewBox, innerHTML: svg.replace(/^<svg[^>]*>/, "").replace("</svg>", "").replaceAll(' fill="currentColor"', "") }
}

const icons = Object.fromEntries(Object.entries(library).map(([name, svg]) => [name, parseIcon(svg)]))

export default function Icon(props) {
  return h("svg", icons[props.name])
}

Icon.props = ["name"]
