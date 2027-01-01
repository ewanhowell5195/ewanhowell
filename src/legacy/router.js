import { setFavicon, setThemeColour } from "./lib/utils.js"
import { site } from "./lib/site.js"
import list from "./routes.js"

const pages = import.meta.glob("./pages/**/*.vue")

let router
let parentRoute
let silent = 0

export const routes = list.map(r => ({
  path: r.path,
  component: pages[`./pages/${r.page}.vue`],
  props: route => Object.assign({}, r.type && { type: r.type }, route.params),
  meta: Object.assign({ title: "Ewan Howell", legacy: true }, r.meta)
}))

export function scrollBehavior(to, from, savedPosition) {
  if (savedPosition) {
    document.documentElement.style.overflowAnchor = "none"
    setTimeout(() => document.documentElement.style.overflowAnchor = "", 1000)
    return savedPosition
  }
  if (silent || to.path === from.path) return false
  return { top: 0 }
}

export function silentNavigate(to, replace) {
  silent++
  const { path, query, hash } = router.resolve(to)
  const location = { path, query, hash, force: true }
  return (replace ? router.replace(location) : router.push(location)).finally(() => silent--)
}

export function notFound(route) {
  return router.replace(parentRoute(route))
}

export function install(instance, findParent) {
  router = instance
  parentRoute = findParent

  router.beforeEach(to => {
    if (silent || !to.meta.legacy) return
    setFavicon("/assets/images/logo/logo_16.webp", "/assets/images/logo/logo_32.webp")
    document.title = to.meta.title
    setThemeColour("#AE3535")
  })

  router.afterEach((to, from, failure) => {
    if (!failure && !silent && to.meta.legacy) site.view++
  })
}
