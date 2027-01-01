<script setup>
  import { computed, watchEffect } from "vue"
  import { useRoute } from "vue-router"
  import { start } from "./router.js"
  import Legacy from "./legacy/App.vue"
  import "./kit/tokens.styl"
  import "./kit/base.styl"

  const route = useRoute()
  const legacy = computed(() => !!(route.matched.length ? route : start).meta.legacy)

  watchEffect(() => document.documentElement.classList.toggle("legacy", legacy.value))
</script>

<template>
  <Legacy v-if="legacy" />
  <div v-else class="ui">
    <RouterView />
  </div>
</template>
