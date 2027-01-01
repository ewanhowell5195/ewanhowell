import { computed } from "vue"

export const toItems = options => options.map(option => typeof option === "object" ? option : { value: option, label: option })

export function tabModel(options, value) {
  const items = computed(() => toItems(options()).map((item, index) => ({ id: String(index), label: item.label, value: item.value })))
  const active = computed({
    get: () => items.value.find(item => item.value === value.value)?.id,
    set: id => value.value = items.value[id].value
  })
  return { items, active }
}
