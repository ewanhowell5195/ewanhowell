<script setup>
  import { ref, reactive, nextTick, onMounted, onBeforeUnmount } from "vue"
  import Icon from "../../components/Icon.js"
  import KitShell from "./Shell.vue"
  import ThemeSample from "./ThemeSample.vue"
  import Button from "../../kit/Button.vue"
  import IconButton from "../../kit/IconButton.vue"
  import IconTile from "../../kit/IconTile.vue"
  import Spinner from "../../kit/Spinner.vue"
  import TextInput from "../../kit/TextInput.vue"
  import TextArea from "../../kit/TextArea.vue"
  import NumberInput from "../../kit/NumberInput.vue"
  import CodeBlock from "../../kit/CodeBlock.vue"
  import FilePicker from "../../kit/FilePicker.vue"
  import Select from "../../kit/Select.vue"
  import ColourPicker from "../../kit/ColourPicker.vue"
  import Toggle from "../../kit/Toggle.vue"
  import Checkbox from "../../kit/Checkbox.vue"
  import Radio from "../../kit/Radio.vue"
  import ChoiceBar from "../../kit/ChoiceBar.vue"
  import Chip from "../../kit/Chip.vue"
  import Badge from "../../kit/Badge.vue"
  import Slider from "../../kit/Slider.vue"
  import Tabs from "../../kit/Tabs.vue"
  import Panel from "../../kit/Panel.vue"
  import Card from "../../kit/Card.vue"
  import Collapsible from "../../kit/Collapsible.vue"
  import Progress from "../../kit/Progress.vue"
  import Stats from "../../kit/Stats.vue"
  import List from "../../kit/List.vue"
  import Table from "../../kit/Table.vue"
  import LinkRow from "../../kit/LinkRow.vue"
  import Notice from "../../kit/Notice.vue"
  import Empty from "../../kit/Empty.vue"
  import Loading from "../../kit/Loading.vue"
  import Failed from "../../kit/Failed.vue"
  import Modal from "../../kit/Modal.vue"
  import Menu from "../../kit/Menu.vue"
  import Popover from "../../kit/Popover.vue"

  const sections = ["Colours", "Themes", "Typography", "Sizes", "Buttons", "Inputs", "Choices", "Panels", "Cards", "Lists", "Tables", "Links", "Labels", "Messages", "Overlays"]

  const colours = [
    {
      name: "Greys",
      note: "The steps that every surface, field, and grey button is picked from.",
      swatches: [["grey-1", "Page"], ["grey-2", "Panel"], ["grey-3"], ["grey-4", "Raised"], ["grey-5"], ["grey-6"], ["grey-7"], ["grey-8"]]
    },
    { name: "Text", swatches: [["text", "Main"], ["text-soft", "Messages"], ["text-muted", "Descriptions"], ["text-faint", "Placeholders"]] },
    { name: "Accent", note: "The main button, anything switched on or picked, links, focus, and success. White inside a red section.", swatches: [["accent", "Main"], ["accent-hover", "Hover"], ["accent-active", "Pressed"], ["accent-text", "Text"], ["accent-tint", "Tint"], ["on-accent", "On accent"]] },
    { name: "Red", note: "Danger and errors.", swatches: [["red", "Main"], ["red-hover", "Hover"], ["red-active", "Pressed"], ["red-text", "Text"], ["red-tint", "Tint"]] },
    { name: "White", note: "The white button, for use over images and colour.", swatches: [["white", "Main"], ["white-hover", "Hover"], ["on-white", "On white"]] },
    { name: "Status", swatches: [["amber-text", "Warning"], ["amber-tint", "Warning tint"], ["blue-text", "Info"], ["blue-tint", "Info tint"]] },
    { name: "Lines and the rest", swatches: [["line", "Divider"], ["line-strong", "Border"], ["line-control", "Control"], ["on-colour", "On red, handles"], ["code-background", "Code"]] }
  ]

  const type = ["display", "headline", "title", "heading", "subheading", "large", "body", "strong", "small", "caption", "code"]

  const spaces = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  const radii = [["radius-inside", "Inside controls"], ["radius-check", "Checkboxes"], ["radius-small", "Chips and badges"], ["radius", "Controls"], ["radius-panel", "Panels"], ["radius-round", "Toggles and sliders"]]
  const options = ["Option 1", "Option 2", "Option 3", "Option 4"]
  const manyOptions = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`)
  const detailed = [{ value: "red", label: "Option 1", colour: "#E5484D", description: "Description" }, { value: "green", label: "Option 2", colour: "#3DD68C", description: "Description" }, { value: "blue", label: "Option 3", colour: "#6C80F6", detail: "Detail" }]
  const columns = [{ id: "name", label: "Name" }, { id: "description", label: "Description", empty: "Empty" }, { id: "detail", label: "Detail", width: "auto", wideOnly: true }]
  const rows = [{ name: "Row 1", description: "Description", detail: "Detail" }, { name: "Row 2", description: "", detail: "Detail" }, { name: "Row 3", description: "A long description that gets cut off when it does not fit in the space that the column has left for it", detail: "Detail" }]
  const groups = [{ name: "Group 1", rows: rows.slice(0, 2) }, { name: "Group 2", rows: rows.slice(2) }]
  const menuItems = [{ label: "Item 1", icon: "edit" }, { label: "Item 2", icon: "content_copy" }, { label: "Disabled", icon: "download", disabled: true }, { label: "Danger", icon: "delete", danger: true }]
  const manyItems = Array.from({ length: 20 }, (_, i) => ({ label: `Item ${i + 1}`, checked: !i }))
  const stats = [{ value: "1,234", label: "Label 1" }, { value: "567", label: "Label 2" }, { value: "89%", label: "Label 3" }]
  const image = "/assets/images/resourcepacks/f8thful/thumbs/cover.avif"
  const icon = "/assets/images/resourcepacks/f8thful/icon.webp"
  const levels = [["ui-level-1", "Page"], ["ui-level-2", "Panel"], ["ui-level-3", "Raised"]]

  const root = ref()
  const values = reactive({})
  const state = reactive({
    text: "Text",
    empty: "",
    search: "Search text",
    long: "",
    code: 'const roll = Math.ceil(Math.random() * 6)\nreturn `You rolled a ${roll}`',
    option: "Option 1",
    none: null,
    detailed: "red",
    manyOption: "Option 12",
    custom: "",
    number: 2.5,
    whole: 5,
    colour: "AE3535",
    accent: null,
    level: "",
    toggleOn: true,
    toggleOff: false,
    locked: true,
    checked: true,
    unchecked: false,
    radio: "1",
    choice: "Option 2",
    slider: 60,
    tab: "Tab 1",
    files: [],
    item: true,
    picked: ["Chip 1"],
    chips: [{ name: "Chip 1", colour: "#E67E22" }, { name: "Chip 2", colour: "#2ECC71" }],
    list: ["Item 1", "Item 2", "Item 3"],
    cards: ["Item 1", "Item 2", "Item 3", "Item 4"],
    card: 0,
    loading: false,
    modal: false,
    danger: false,
    wide: false
  })

  function colourText(value) {
    if (!value.startsWith("rgba(")) return value
    const [red, green, blue, opacity] = value.slice(5, -1).split(",").map(Number)
    return `#${[red, green, blue].map(part => part.toString(16).padStart(2, "0")).join("")} ${Math.round(opacity * 100)}%`
  }

  async function read() {
    await nextTick()
    if (!root.value) return
    const style = getComputedStyle(root.value)
    const names = colours.flatMap(group => group.swatches.map(swatch => swatch[0])).concat(radii.map(radius => radius[0]))
    for (const name of names) values[name] = colourText(style.getPropertyValue(`--ui-${name}`).trim())
    const probe = document.createElement("i")
    probe.style.cssText = "position: absolute; display: block; visibility: hidden"
    root.value.append(probe)
    for (const name of spaces.map(space => `space-${space}`).concat("section")) {
      probe.style.width = `var(--ui-${name})`
      values[name] = `${Math.round(parseFloat(getComputedStyle(probe).width))}px`
    }
    for (const name of type) {
      probe.className = `ui-${name}`
      const font = getComputedStyle(probe)
      const size = parseFloat(font.fontSize)
      values[name] = `${font.fontWeight} ${Math.round(size * 10) / 10}px/${Math.round(parseFloat(font.lineHeight) / size * 100) / 100}`
    }
    probe.remove()
  }

  function pick(name) {
    state.picked = state.picked.includes(name) ? state.picked.filter(picked => picked !== name) : state.picked.concat(name)
  }

  function load() {
    state.loading = true
    setTimeout(() => state.loading = false, 1500)
  }

  function jump(section) {
    root.value.querySelector(`#kit-${section.toLowerCase()}`).scrollIntoView({ behavior: "smooth" })
  }

  onMounted(() => {
    read()
    addEventListener("resize", read)
  })

  onBeforeUnmount(() => removeEventListener("resize", read))
</script>

<template>
  <KitShell>
    <template #nav>
      <a v-for="section in sections" :key="section" :href="`#kit-${section.toLowerCase()}`" @click.prevent="jump(section)">{{ section }}</a>
    </template>

    <div ref="root">
      <main>
        <section id="kit-colours">
          <h2 class="ui-title">Colours</h2>
          <div v-for="group in colours" :key="group.name" class="group">
            <h3 class="ui-caption">{{ group.name }}</h3>
            <p v-if="group.note" class="ui-small">{{ group.note }}</p>
            <div class="swatches">
              <div v-for="[name, use] in group.swatches" :key="name" class="swatch">
                <i :style="{ backgroundColor: `var(--ui-${name})` }"></i>
                <strong>{{ use ?? name }}</strong>
                <code>--ui-{{ name }}</code>
                <code>{{ values[name] }}</code>
              </div>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Surfaces</h3>
            <p class="ui-small">The same field and button on each surface. Both are always lighter than what they sit on.</p>
            <div class="levels">
              <div v-for="[level, name] in levels" :key="level" class="level" :class="level">
                <strong>{{ name }}</strong>
                <TextInput v-model="state.level" placeholder="Field" />
                <Button secondary>Button</Button>
              </div>
            </div>
          </div>
        </section>

        <section id="kit-themes">
          <h2 class="ui-title">Themes</h2>
          <p class="ui-small">Add a theme class to a whole section, or to any part inside one, to change its colours. Themes can sit inside each other in any order.</p>
          <ThemeSample theme="green" title="Green">
            <ThemeSample theme="dark" title="Dark inside green" />
          </ThemeSample>
          <ThemeSample theme="red" title="Red" />
        </section>

        <section id="kit-typography">
          <h2 class="ui-title">Typography</h2>
          <div class="type">
            <div v-for="name in type" :key="name">
              <span class="ui-caption">{{ name[0].toUpperCase() + name.slice(1) }}<code>{{ values[name] }}</code></span>
              <div><span :class="`ui-${name}`">The quick brown fox jumps over the lazy dog</span></div>
            </div>
          </div>
        </section>

        <section id="kit-sizes">
          <h2 class="ui-title">Sizes</h2>
          <div class="group">
            <h3 class="ui-caption">Spacing</h3>
            <p class="ui-small">Steps 8 and up shrink on narrower screens, and so do the display, headline, and title text sizes. The values shown are for this window.</p>
            <div class="spaces">
              <div v-for="space in spaces" :key="space">
                <span><i :style="{ width: `var(--ui-space-${space})` }"></i></span>
                <code>--ui-space-{{ space }}</code>
                <code>{{ values[`space-${space}`] }}</code>
              </div>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Sections</h3>
            <p class="ui-small">Padding above and below each page section.</p>
            <div class="spaces">
              <div>
                <span><i :style="{ width: 'var(--ui-section)' }"></i></span>
                <code>--ui-section</code>
                <code>{{ values.section }}</code>
              </div>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Corners</h3>
            <div class="swatches">
              <div v-for="[name, use] in radii" :key="name" class="swatch">
                <i class="corner" :style="{ borderRadius: `var(--ui-${name})` }"></i>
                <strong>{{ use }}</strong>
                <code>--ui-{{ name }}</code>
                <code>{{ values[name] }}</code>
              </div>
            </div>
          </div>
        </section>

        <section id="kit-buttons">
          <h2 class="ui-title">Buttons</h2>
          <div class="group">
            <h3 class="ui-caption">Kinds</h3>
            <div class="row">
              <Button>Primary</Button>
              <Button secondary>Secondary</Button>
              <Button secondary danger>Quiet danger</Button>
              <Button danger>Danger</Button>
              <Button dashed icon="add">Dashed</Button>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">White</h3>
            <p class="ui-small">For use over an image or a colour.</p>
            <div class="band">
              <Button white>White</Button>
              <Button white icon="download">White</Button>
              <Button small white>White</Button>
              <Button white disabled>Disabled</Button>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Small</h3>
            <div class="row">
              <Button small>Primary</Button>
              <Button small secondary>Secondary</Button>
              <Button small secondary danger>Quiet danger</Button>
              <Button small danger>Danger</Button>
              <Button small dashed icon="add">Dashed</Button>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">With an icon</h3>
            <div class="row">
              <Button icon="add">Primary</Button>
              <Button secondary icon="link">Secondary</Button>
              <Button secondary danger icon="delete">Quiet danger</Button>
              <Button danger icon="delete">Danger</Button>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Disabled and loading</h3>
            <div class="row">
              <Button disabled>Disabled</Button>
              <Button secondary disabled>Disabled</Button>
              <Button loading>Loading</Button>
              <Button :loading="state.loading" @click="load">Click to load</Button>
              <Spinner />
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Icon buttons</h3>
            <div class="row">
              <IconButton icon="add" label="Icon button" />
              <IconButton icon="delete" label="Danger" danger />
              <IconButton icon="search" label="Without a background" ghost />
              <IconButton icon="tune" label="Disabled" disabled />
              <IconButton icon="add" label="Small" small />
              <IconButton icon="delete" label="Small danger" danger small />
              <IconButton icon="add" label="Dashed" dashed />
              <IconButton icon="add" label="Small dashed" dashed small />
            </div>
          </div>
        </section>

        <section id="kit-inputs">
          <h2 class="ui-title">Inputs</h2>
          <div class="group">
            <h3 class="ui-caption">Text</h3>
            <div class="grid">
              <TextInput v-model="state.text" label="Text" />
              <TextInput v-model="state.empty" label="Placeholder and help" placeholder="Placeholder">
                <template #help>Help can include <code class="ui-code">code</code>.</template>
              </TextInput>
              <TextInput v-model="state.search" label="Icon and clear button" icon="search" placeholder="Search" clearable />
              <TextInput v-model="state.text" label="Error" error="What is wrong and how to fix it." />
              <TextInput v-model="state.text" label="Disabled" disabled />
            </div>
            <TextArea v-model="state.long" label="Long text" placeholder="Placeholder" help="Grows to fit, and shows a count close to its limit." :maxlength="200" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Code</h3>
            <CodeBlock class="full" :code="state.code" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Select menu</h3>
            <div class="grid">
              <Select v-model="state.option" label="Select" :options="options" />
              <Select v-model="state.none" label="Placeholder" placeholder="Choose an option" :options="options" />
              <Select v-model="state.option" label="Prefix" prefix="#" :options="options" />
              <Select v-model="state.option" label="Default" default="Option 1" :options="options" />
              <Select v-model="state.detailed" label="Descriptions and colours" :options="detailed" />
              <Select v-model="state.manyOption" label="Search" searchable :options="manyOptions" />
              <Select v-model="state.custom" label="Search and custom value" custom placeholder="Choose or type a value" :options="options" />
              <Select v-model="state.none" label="Error" placeholder="Choose an option" error="Choose an option to continue." :options="options" />
              <Select v-model="state.option" label="Disabled" :options="options" disabled />
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Number</h3>
            <div class="grid">
              <NumberInput v-model="state.number" label="Number" />
              <NumberInput v-model="state.number" label="Unit" unit="seconds" />
              <NumberInput v-model="state.whole" label="Whole numbers from 1 to 100" :min="1" :max="100" integer />
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Pickers</h3>
            <div class="grid">
              <ColourPicker v-model="state.colour" label="Colour" />
              <ColourPicker v-model="state.accent" label="Colour with a default" default="AE3535" />
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Files</h3>
            <div class="grid">
              <FilePicker multiple :description="state.files.length ? state.files.join(', ') : 'Or drop one here'" @pick="state.files = $event.map(file => file.name)" />
              <FilePicker title="Disabled" disabled />
            </div>
          </div>
        </section>

        <section id="kit-choices">
          <h2 class="ui-title">Choices</h2>
          <div class="group">
            <h3 class="ui-caption">Toggles</h3>
            <div class="row">
              <Toggle v-model="state.toggleOn" />
              <Toggle v-model="state.toggleOff" />
              <Toggle v-model="state.locked" disabled />
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Checkboxes and radio buttons</h3>
            <div class="row wide">
              <Checkbox v-model="state.checked">Checkbox</Checkbox>
              <Checkbox v-model="state.unchecked">Checkbox</Checkbox>
              <Checkbox v-model="state.locked" disabled>Disabled</Checkbox>
            </div>
            <div class="row wide">
              <Radio v-model="state.radio" value="1">Radio button 1</Radio>
              <Radio v-model="state.radio" value="2">Radio button 2</Radio>
              <Radio v-model="state.radio" value="3" disabled>Disabled</Radio>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Choice bar</h3>
            <ChoiceBar v-model="state.choice" label="Choice bar" :options="options" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Tabs</h3>
            <Tabs v-model="state.tab" :tabs="['Tab 1', 'Tab 2', 'Tab 3']" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Chips</h3>
            <div class="row">
              <Chip v-for="chip in state.chips" :key="chip.name" :colour="chip.colour" removable @remove="state.chips.splice(state.chips.indexOf(chip), 1)">{{ chip.name }}</Chip>
              <Chip>Chip</Chip>
              <Chip add>Add chip</Chip>
            </div>
            <div class="row">
              <Chip v-for="i in 4" :key="i" :count="i * 4" :selected="state.picked.includes(`Chip ${i}`)" @click="pick(`Chip ${i}`)">Chip {{ i }}</Chip>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Slider</h3>
            <Slider v-model="state.slider" label="Slider" class="narrow" />
            <Slider v-model="state.slider" label="Slider with a number input and unit" suffix="%" class="narrow" editable integer />
          </div>
        </section>

        <section id="kit-panels">
          <h2 class="ui-title">Panels</h2>
          <div class="group">
            <h3 class="ui-caption">Panel</h3>
            <Panel padded>Panel content</Panel>
          </div>
          <div class="group">
            <h3 class="ui-caption">Collapsible</h3>
            <Collapsible class="full" title="Title" detail="Detail"><div class="inside">Content</div></Collapsible>
            <Collapsible class="full" title="Open to start with" expanded><div class="inside">Content</div></Collapsible>
          </div>
          <div class="group">
            <h3 class="ui-caption">Stats</h3>
            <Stats class="full" :items="stats" />
            <Stats plain :items="stats" />
          </div>
        </section>

        <section id="kit-cards">
          <h2 class="ui-title">Cards</h2>
          <div class="grid">
            <Card to="/kit" title="Title" description="Description" :image="image" />
            <Card to="/kit" title="Image, icon, and detail" description="Description" :image="image" :icon="icon">
              <template #detail><Icon name="download" />Detail</template>
              <Badge type="success">Badge</Badge>
              <Badge>Badge</Badge>
            </Card>
            <Card to="/kit" title="Label in the corner" description="A longer description that gets cut off after three lines, so every card in a row stays about the same height no matter how much text it has to show inside it, even when there is a lot" :image="image">
              <template #corner><Badge type="solid">Badge</Badge></template>
            </Card>
            <Card to="/kit" title="Without an image" description="Description" :icon="icon" />
            <Card title="Without a link" description="Description" :image="image" />
          </div>
        </section>

        <section id="kit-lists">
          <h2 class="ui-title">Lists</h2>
          <div class="group">
            <h3 class="ui-caption">List</h3>
            <List v-slot="{ entry }" v-model="state.list">{{ entry }}</List>
          </div>
          <div class="group">
            <h3 class="ui-caption">Reorderable and removable</h3>
            <p class="ui-small">Drag the handle, or focus it and use the arrow keys.</p>
            <List v-slot="{ entry }" v-model="state.list" reorderable removable :names="state.list">{{ entry }}</List>
          </div>
          <div class="group">
            <h3 class="ui-caption">Selectable grid</h3>
            <p class="ui-small">The whole item can be dragged.</p>
            <List v-slot="{ entry }" v-model="state.cards" v-model:selected="state.card" grid selectable reorderable :names="state.cards">{{ entry }}</List>
          </div>
        </section>

        <section id="kit-tables">
          <h2 class="ui-title">Tables</h2>
          <p class="ui-small">Columns stack into one when there is not enough room for them.</p>
          <div class="group">
            <h3 class="ui-caption">Table</h3>
            <Panel><Table :columns="columns" :rows="rows" /></Panel>
          </div>
          <div class="group">
            <h3 class="ui-caption">Groups, icons, links, and actions</h3>
            <Panel>
              <Table :columns="columns" :groups="groups" :icon="() => 'star'" :to="() => '/kit'">
                <template #actions>
                  <IconButton small icon="content_copy" label="Duplicate" />
                  <IconButton small danger icon="delete" label="Remove" />
                </template>
              </Table>
            </Panel>
          </div>
        </section>

        <section id="kit-links">
          <h2 class="ui-title">Links</h2>
          <div class="group">
            <h3 class="ui-caption">Link rows</h3>
            <Panel>
              <LinkRow to="/kit" title="Title" />
              <LinkRow to="/kit" icon="star" title="Title" description="Description" />
              <LinkRow to="/kit" icon="star" title="Title" description="Description"><template #end><Badge>5</Badge></template></LinkRow>
              <LinkRow to="/kit" title="Title" subtitle="Subtitle" description="Description" detail="Detail"><template #start><img :src="icon" alt="" class="picture"></template></LinkRow>
            </Panel>
          </div>
          <div class="group">
            <h3 class="ui-caption">Link cards</h3>
            <div class="grid">
              <LinkRow card to="/kit" title="Title"><template #start><img :src="icon" alt="" class="picture"></template></LinkRow>
              <LinkRow card to="/kit" icon="star" title="Title" description="Description" />
              <LinkRow card href="/kit" link-icon="add" title="Another icon" description="Description" />
            </div>
          </div>
        </section>

        <section id="kit-labels">
          <h2 class="ui-title">Labels</h2>
          <div class="group">
            <h3 class="ui-caption">Badges</h3>
            <div class="row">
              <Badge>Badge</Badge>
              <Badge>12</Badge>
              <Badge type="info">Info</Badge>
              <Badge type="success">Success</Badge>
              <Badge type="warning">Warning</Badge>
              <Badge type="danger">Danger</Badge>
              <Badge type="solid">Solid</Badge>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Icon tiles</h3>
            <div class="row">
              <IconTile icon="star" />
              <IconTile icon="star" colour="red" />
              <IconTile icon="star" colour="amber" />
              <IconTile icon="star" colour="blue" />
            </div>
          </div>
        </section>

        <section id="kit-messages">
          <h2 class="ui-title">Messages</h2>
          <div class="stack">
            <Notice title="Warning">Description</Notice>
            <Notice type="danger" title="Danger">Description</Notice>
            <Notice type="success" title="Success">Description</Notice>
            <Notice type="info" title="Info">Description</Notice>
            <Notice type="info">Without a title</Notice>
          </div>
          <div class="group">
            <h3 class="ui-caption">Empty</h3>
            <Empty class="full">There is nothing here yet</Empty>
            <Empty plain class="full">Without a panel</Empty>
          </div>
          <div class="group">
            <h3 class="ui-caption">Loading</h3>
            <Loading class="full" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Progress</h3>
            <Progress class="full" label="Progress" :value="state.slider" />
          </div>
          <div class="group">
            <h3 class="ui-caption">Failed</h3>
            <Failed class="full">What went wrong.</Failed>
          </div>
        </section>

        <section id="kit-overlays">
          <h2 class="ui-title">Overlays</h2>
          <div class="group">
            <h3 class="ui-caption">Menus</h3>
            <div class="row">
              <Menu :items="menuItems"><template #trigger="{ toggle, open }"><Button secondary aria-haspopup="menu" :aria-expanded="open" @click="toggle">Menu</Button></template></Menu>
              <Menu :items="[{ label: 'Stays open', checked: state.item, keepOpen: true, run: () => state.item = !state.item }, { label: 'Item 2' }]"><template #trigger="{ toggle, open }"><Button secondary aria-haspopup="menu" :aria-expanded="open" @click="toggle">Checked items</Button></template></Menu>
              <Menu searchable :items="manyItems" :footer="[{ label: 'Footer item', icon: 'grid_view' }]"><template #trigger="{ toggle, open }"><Button secondary aria-haspopup="menu" :aria-expanded="open" @click="toggle">Search and footer</Button></template></Menu>
              <Menu right :items="menuItems"><template #trigger="{ toggle, open }"><IconButton icon="more_vert" label="Right aligned" aria-haspopup="menu" :aria-expanded="open" @click="toggle" /></template></Menu>
            </div>
          </div>
          <div class="group">
            <h3 class="ui-caption">Popover</h3>
            <Popover>
              <template #trigger="{ toggle, open }"><Button secondary :aria-expanded="open" @click="toggle">Popover</Button></template>
              <template #default="{ close }">
                <TextInput v-model="state.text" label="Text" />
                <Button small @click="close">Done</Button>
              </template>
            </Popover>
          </div>
          <div class="group">
            <h3 class="ui-caption">Modals</h3>
            <div class="row">
              <Button secondary @click="state.modal = true">Modal</Button>
              <Button secondary @click="state.wide = true">Wide modal</Button>
              <Button secondary danger @click="state.danger = true">Danger modal</Button>
            </div>
          </div>
        </section>
      </main>

      <Modal v-model="state.modal" title="Modal title">
        Modal content
        <template #actions>
          <Button secondary @click="state.modal = false">Cancel</Button>
          <Button @click="state.modal = false">Confirm</Button>
        </template>
      </Modal>
      <Modal v-model="state.danger" title="Remove item?">
        This cannot be undone.
        <template #actions>
          <Button secondary @click="state.danger = false">Cancel</Button>
          <Button danger @click="state.danger = false">Remove</Button>
        </template>
      </Modal>
      <Modal v-model="state.wide" wide title="Modal title">
        <div class="stack">
          <TextInput v-model="state.text" label="Text" />
          <Select v-model="state.option" label="Select" :options="options" />
        </div>
        <template #actions>
          <Button @click="state.wide = false">Close</Button>
        </template>
      </Modal>
    </div>
  </KitShell>
</template>

<style lang="stylus" scoped>
  main
    display: flex
    flex-direction: column
    gap: var(--ui-space-9)
    max-width: 1120px
    margin: 0 auto
    padding: var(--ui-space-8) var(--ui-space-7) var(--ui-space-10)

  section
    display: flex
    flex-direction: column
    gap: var(--ui-space-5)
    min-width: 0
    scroll-margin-top: 76px

  h2, h3, p
    margin: 0

  h2 + p
    margin-top: calc(var(--ui-space-3) * -1)

  .group
    display: flex
    flex-direction: column
    align-items: flex-start
    gap: var(--ui-space-3)

    & > *
      max-width: 100%

    > .grid, > .list, > .field, > .panel
      width: 100%

  .row
    display: flex
    flex-wrap: wrap
    align-items: center
    gap: var(--ui-space-3)

    &.wide
      gap: var(--ui-space-3) var(--ui-space-6)

  .band
    display: flex
    flex-wrap: wrap
    align-items: center
    align-self: stretch
    gap: var(--ui-space-3)
    padding: var(--ui-space-7) var(--ui-space-5)
    border-radius: var(--ui-radius-panel)
    background: url("/assets/images/resourcepacks/f8thful/thumbs/farm.avif") center unquote("/") cover

  .grid
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr))
    gap: var(--ui-space-5)

  .stack
    display: flex
    flex-direction: column
    gap: var(--ui-space-3)

  .full
    align-self: stretch

  .inside
    padding: var(--ui-space-4) var(--ui-space-5)

  .picture
    flex: none
    width: 40px
    height: 40px
    border-radius: var(--ui-radius)

  .narrow
    width: 360px

  code
    font: var(--ui-type-code)
    color: var(--ui-text-muted)

  .swatches
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr))
    gap: var(--ui-space-3)
    width: 100%

  .swatch
    display: flex
    flex-direction: column
    gap: 2px
    min-width: 0

    i
      height: 56px
      margin-bottom: var(--ui-space-2)
      border: 1px solid var(--ui-line-strong)
      border-radius: var(--ui-radius-panel)

    .corner
      width: 56px
      border: none
      background-color: var(--ui-grey-6)

  .levels
    display: grid
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))
    gap: var(--ui-space-3)
    width: 100%

  .level
    display: flex
    flex-direction: column
    align-items: flex-start
    gap: var(--ui-space-3)
    padding: var(--ui-space-5)
    border: 1px solid var(--ui-line-strong)
    border-radius: var(--ui-radius-panel)
    background-color: var(--ui-surface)

    & > :nth-child(2)
      width: 100%

  .type
    display: flex
    flex-direction: column

    & > div
      display: flex
      flex-wrap: wrap
      align-items: baseline
      gap: var(--ui-space-2) var(--ui-space-6)
      padding: var(--ui-space-4) 0
      border-top: 1px solid var(--ui-line)

    & > div > :first-child
      display: flex
      flex-direction: column
      gap: 2px
      flex: none
      width: 150px

    & > div > :last-child
      flex: 1 1 280px
      min-width: 0

  .spaces
    display: flex
    flex-direction: column
    gap: var(--ui-space-2)

    div
      display: flex
      align-items: center
      gap: var(--ui-space-3)

    span
      flex: none
      width: 160px

    i
      display: block
      height: 14px
      border-radius: var(--ui-radius-inside)
      background-color: var(--ui-accent)

    code:first-of-type
      width: 120px

    h3 + p
      margin-top: var(--ui-space-1)
</style>
