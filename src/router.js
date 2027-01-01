import { createRouter, createWebHistory } from "vue-router"
import * as legacy from "./legacy/router.js"

const kit = import.meta.env.DEV ? [
  { path: "/kit", component: () => import("./pages/kit/index.vue"), meta: { title: "UI kit - Ewan Howell" } },
  { path: "/kit/designs", component: () => import("./pages/kit/designs.vue"), meta: { title: "UI kit designs - Ewan Howell" } }
] : []

export const router = createRouter({
  history: createWebHistory(),
  routes: legacy.routes.concat(kit, { path: "/:pathMatch(.*)*", name: "missing", component: { render: () => null } }),
  scrollBehavior: (to, from, savedPosition) => to.meta.legacy ? legacy.scrollBehavior(to, from, savedPosition) : savedPosition ?? (to.path === from.path ? false : { top: 0 })
})

function parentRoute(route) {
  const parts = route.path.replace(/\/$/, "").split("/")
  for (let i = 1; i < parts.length; i++) {
    const path = parts.slice(0, -i).join("/") || "/"
    if (router.resolve(path).name !== "missing") return { path, query: route.query, replace: true }
  }
  return { path: "/", query: route.query, replace: true }
}

const first = router.resolve(location.pathname)

export const start = first.name === "missing" ? router.resolve(parentRoute(first)) : first

router.beforeEach(to => {
  if (to.name === "missing") return parentRoute(to)
  if (!to.meta.legacy) document.title = to.meta.title
})

legacy.install(router, parentRoute)
