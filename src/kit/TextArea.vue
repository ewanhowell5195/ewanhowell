<script setup>
  import { ref, computed, watch, onMounted } from "vue"
  import Field from "./Field.vue"

  defineOptions({ inheritAttrs: false })
  const props = defineProps({ label: String, help: String, error: String, invalid: Boolean, maxlength: Number, disabled: Boolean })

  const value = defineModel({ type: String })

  const area = ref()
  const nearLimit = computed(() => props.maxlength && value.value.length > props.maxlength * .8)

  function resize() {
    area.value.style.height = "0"
    area.value.style.height = `${area.value.scrollHeight}px`
  }

  watch(value, resize, { flush: "post" })
  onMounted(resize)
</script>

<template>
  <Field :label="label" :help="help" :error="error" v-slot="{ id }">
    <div class="control" :class="{ invalid: invalid || error, disabled }" @click.self="area.focus()">
      <textarea :id="id" ref="area" v-model="value" rows="1" v-bind="$attrs" :maxlength="maxlength" :disabled="disabled" :aria-invalid="!!(invalid || error) || undefined"></textarea>
      <div v-if="nearLimit" class="bottom">
        <span>{{ value.length }} / {{ maxlength }}</span>
      </div>
    </div>
  </Field>
</template>

<style lang="stylus" scoped>
  @import "./control.styl"
  @import "./shared.styl"

  .control
    display: block
    padding: var(--ui-space-3)
    cursor: text

  textarea
    bare-input()
    display: block
    width: 100%
    min-height: 72px
    max-height: 480px
    resize: none

  .bottom
    display: flex
    align-items: center
    justify-content: flex-end
    gap: var(--ui-space-3)
    margin-top: var(--ui-space-1)
    cursor: default

    span
      color: var(--ui-text-faint)
      font: var(--ui-type-small)
      user-select: none
</style>
