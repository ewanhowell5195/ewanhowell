<script setup>
  import { reactive } from "vue"
  import Button from "../../kit/Button.vue"
  import Checkbox from "../../kit/Checkbox.vue"
  import Chip from "../../kit/Chip.vue"
  import ChoiceBar from "../../kit/ChoiceBar.vue"
  import Notice from "../../kit/Notice.vue"
  import Panel from "../../kit/Panel.vue"
  import Select from "../../kit/Select.vue"
  import Slider from "../../kit/Slider.vue"
  import TextInput from "../../kit/TextInput.vue"
  import Toggle from "../../kit/Toggle.vue"

  defineProps({ theme: String, title: String, text: String })

  const state = reactive({ text: "Text", option: "Option 1", on: true, off: false, checked: true, choice: "Option 2", slider: 60 })
</script>

<template>
  <div class="sample" :class="`ui-${theme}`">
    <div>
      <h3 class="ui-heading">{{ title }} <code class="ui-code">ui-{{ theme }}</code></h3>
      <p v-if="text" class="ui-small">{{ text }}</p>
    </div>
    <div class="row">
      <Button>Primary</Button>
      <Button secondary>Secondary</Button>
      <Button secondary danger>Quiet danger</Button>
      <Button danger>Danger</Button>
    </div>
    <div class="fields">
      <TextInput v-model="state.text" label="Text" help="Help" />
      <Select v-model="state.option" label="Select" :options="['Option 1', 'Option 2', 'Option 3']" />
    </div>
    <div class="row wide">
      <Toggle v-model="state.on" />
      <Checkbox v-model="state.checked">Checkbox</Checkbox>
      <ChoiceBar v-model="state.choice" label="Choice bar" :options="['Option 1', 'Option 2', 'Option 3']" />
      <Chip colour="#E67E22">Chip</Chip>
      <code class="ui-code">Code</code>
    </div>
    <Slider v-model="state.slider" class="slider" />
    <Panel padded>
      <div class="row">
        <span class="grow">Panel</span>
        <Chip :selected="state.off" @click="state.off = !state.off">Chip</Chip>
        <Button small secondary>Button</Button>
      </div>
    </Panel>
    <Notice title="Notice">Description</Notice>
    <slot></slot>
  </div>
</template>

<style lang="stylus" scoped>
  .sample
    display: flex
    flex-direction: column
    gap: var(--ui-space-5)
    min-width: 0
    padding: var(--ui-space-6)
    border-radius: var(--ui-radius-panel)

  h3, p
    margin: 0

  .row
    display: flex
    flex-wrap: wrap
    align-items: center
    gap: var(--ui-space-3)

    &.wide
      gap: var(--ui-space-3) var(--ui-space-6)

  .fields
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))
    gap: var(--ui-space-5)

  .grow
    flex: 1

  .slider
    max-width: 320px

  @media (max-width: 600px)
    .sample
      padding: var(--ui-space-4)
</style>
