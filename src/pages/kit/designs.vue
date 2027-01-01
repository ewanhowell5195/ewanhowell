<script setup>
  import { onMounted, onBeforeUnmount } from "vue"
  import FluidTabs from "fluid-tabs-vue"
  import Icon from "../../components/Icon.js"
  import "./designs.css"

  const designs = [
    { id: "classic-pick", letter: "A15", name: "Classic + Glass + Darker", note: "A6 with A7's colours, slightly less rounding, green main buttons, and red only for danger.", mix: ["d-classic-glass", "d-classic-deep"] },
    { id: "classic", letter: "A", name: "Classic", note: "The current site, tidied up. Square, solid red and green." },
    { id: "classic-light", letter: "A1", name: "Classic, slightly soft", note: "Classic with small rounded corners and no outlines." },
    { id: "classic-soft", letter: "A2", name: "Classic + Soft", note: "Classic's colours and solid buttons, with Soft's rounding, font and tabs.", tabs: "pill" },
    { id: "classic-tint", letter: "A3", name: "Classic + Soft buttons", note: "Red header, green-tinted greys, and Soft's quiet tinted buttons." },
    { id: "classic-glass", letter: "A6", name: "Classic + Glass", note: "A pack screenshot behind the top, and solid soft panels below." },
    { id: "classic-deep", letter: "A7", name: "Darker", note: "Near black greys and a deeper green.", tone: true },
    { id: "classic-bright", letter: "A8", name: "Bright", note: "A bright green with dark text, and lighter greys.", tone: true },
    { id: "classic-green", letter: "A9", name: "Green first", note: "Red and green swapped: green header and main buttons.", tone: true },
    { id: "classic-forest", letter: "A10", name: "Dark green", note: "Red header over the dark greens from the current site.", tone: true },
    { id: "classic-warm", letter: "A11", name: "Warm", note: "Moss green and brown-tinted greys.", tone: true },
    { id: "classic-cool", letter: "A12", name: "Cool", note: "Teal instead of green, and blue-tinted greys.", tone: true },
    { id: "classic-dark", letter: "A13", name: "Dark header", note: "Classic's colours, with a grey header and a red line under it.", tone: true },
    { id: "classic-red", letter: "A14", name: "Red only", note: "No green: red, white and slightly warm greys.", tone: true },
    { id: "soft", letter: "B", name: "Soft", note: "Rounded, green-tinted greys, and quiet tinted buttons.", tabs: "pill" },
    { id: "outline", letter: "C", name: "Outline", note: "Near black, thin lines, and buttons that fill in when you hover." },
    { id: "glass", letter: "F", name: "Glass", note: "See-through panels over your pack screenshots, with white buttons." }
  ]
  const packs = [
    { id: "f8thful", title: "F8thful", text: "The Vanilla 8x8 Resource Pack", downloads: "1.8M", tags: ["Resource Pack"] },
    { id: "mini-items", title: "Mini Items", text: "Free up your screen space with half sized items", downloads: "1.9M", tags: ["Resource Pack", "Mods optional"] }
  ]
  const sorts = [{ id: "popular", label: "Popular" }, { id: "newest", label: "Newest" }, { id: "name", label: "Name" }]
  const sections = [{ id: "packs", label: "Packs" }, { id: "maps", label: "Maps" }, { id: "mods", label: "Mods" }]
  const types = [["Texture Pack", 13], ["Tweak", 31], ["Fix", 2], ["Addon", 16]]

  let fonts

  onMounted(() => {
    fonts = document.createElement("link")
    fonts.rel = "stylesheet"
    fonts.href = "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Figtree:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap"
    document.head.append(fonts)
  })

  onBeforeUnmount(() => fonts.remove())

  const jump = id => document.querySelector(`#design-${id}`).scrollIntoView({ behavior: "smooth" })
</script>

<template>
  <div class="designs">
    <nav class="jump">
      <a v-for="design in designs" :key="design.id" :href="`#design-${design.id}`" @click.prevent="jump(design.id)"><b>{{ design.letter }}</b>{{ design.name }}</a>
    </nav>

    <section v-for="design in designs" :id="`design-${design.id}`" :key="design.id" class="entry">
      <div class="title"><b>{{ design.letter }}</b><h2>{{ design.name }}</h2><p>{{ design.note }}</p></div>

      <div class="board" :class="[`d-${design.id}`, { 'd-classic': design.id.startsWith('classic'), 'd-classic-light': design.tone }, design.mix]">
        <header class="bar">
          <img src="/assets/images/logo/logo.webp" alt="">
          <a class="on">Home</a>
          <a>Minecraft</a>
          <a>Blockbench Plugins</a>
          <a>Tools</a>
          <span class="grow"></span>
          <button type="button" class="icon plain" aria-label="Search"><Icon name="search" /></button>
        </header>

        <div class="hero">
          <img :src="`/assets/images/resourcepacks/f8thful/icon.webp`" alt="">
          <div class="grow">
            <h1>F8thful</h1>
            <p>The Vanilla 8x8 Resource Pack</p>
          </div>
          <div class="buttons">
            <button type="button" class="btn main"><Icon name="download" /><span>Download</span></button>
            <button type="button" class="btn second"><Icon name="menu_book" /><span>Guide</span></button>
          </div>
        </div>

        <div class="cols">
          <div class="col">
            <h4>Buttons</h4>
            <div v-if="design.mix" class="buttons">
              <button type="button" class="btn main"><span>Primary</span></button>
              <button type="button" class="btn second"><span>Secondary</span></button>
              <button type="button" class="btn danger"><span>Quiet danger</span></button>
              <button type="button" class="btn stop"><span>Danger</span></button>
            </div>
            <div v-else class="buttons">
              <button type="button" class="btn main"><span>Main</span></button>
              <button type="button" class="btn alt"><span>Alternative</span></button>
              <button type="button" class="btn second"><span>Secondary</span></button>
              <button type="button" class="btn danger"><span>Remove</span></button>
            </div>
            <div class="buttons">
              <button type="button" class="btn main small"><span>Small</span></button>
              <button type="button" class="btn second small"><span>Small</span></button>
              <button type="button" class="btn main" disabled><span>Disabled</span></button>
              <button type="button" class="btn main loading" aria-label="Loading"><span>Loading</span><i></i></button>
              <button type="button" class="icon" aria-label="Link"><Icon name="link" /></button>
              <button type="button" class="icon" aria-label="Remove"><Icon name="delete" /></button>
            </div>

            <div v-if="design.mix" class="band"><div><strong>Title</strong><p>Description</p></div><button type="button" class="btn alt"><span>White</span></button></div>

            <h4>Inputs</h4>
            <div class="pair">
              <label class="field"><span>Text</span><div class="input"><input value="Text"></div><small>Help text goes here.</small></label>
              <label class="field bad"><span>Error</span><div class="input"><input value="Text"></div><small>What is wrong and how to fix it.</small></label>
            </div>
            <div class="pair">
              <label class="field"><span>Search</span><div class="input"><Icon name="search" /><input placeholder="Search..."></div></label>
              <div class="field">
                <span>Sort</span>
                <div class="input select">Recently popular<Icon name="expand_more" /></div>
                <div class="menu">
                  <a class="on">Recently popular<Icon name="check" /></a>
                  <a class="hover">Most downloaded</a>
                  <a>Recently updated</a>
                </div>
              </div>
            </div>

            <h4>Choices</h4>
            <FluidTabs class="seg" :tabs="sorts" tab-style="slide" />
            <div class="chips">
              <label v-for="([type, count], n) in types" :key="type"><input type="checkbox" :checked="n === 1"><span>{{ type }}<small>{{ count }}</small></span></label>
            </div>
            <div class="checks">
              <label class="check"><input type="checkbox" checked><i><Icon name="check" /></i>Checkbox</label>
              <label class="check"><input type="checkbox"><i><Icon name="check" /></i>Checkbox</label>
              <label class="radio"><input type="radio" :name="`radio-${design.id}`" checked><i></i>Radio</label>
              <label class="radio"><input type="radio" :name="`radio-${design.id}`"><i></i>Radio</label>
            </div>
            <input type="range" value="60" aria-label="Slider" :style="{ '--at': '60%' }" @input="$event.target.style.setProperty('--at', `${$event.target.value}%`)">
          </div>

          <div class="col">
            <FluidTabs class="tabs" :tabs="sections" :tab-style="design.tabs" />
            <div class="cards">
              <a v-for="pack in packs" :key="pack.id" class="card">
                <div class="shot"><img :src="`/assets/images/resourcepacks/${pack.id}/thumbs/cover.avif`" alt=""></div>
                <div class="text">
                  <strong>{{ pack.title }}<em><Icon name="download" />{{ pack.downloads }}</em></strong>
                  <p>{{ pack.text }}</p>
                  <div><span v-for="(tag, n) in pack.tags" :key="tag" class="badge" :class="{ warn: n }">{{ tag }}</span></div>
                </div>
              </a>
            </div>
            <div class="panel">
              <div class="row"><div><strong>Setting</strong><p>Description</p></div><label class="toggle"><input type="checkbox" checked aria-label="Setting"><i></i></label></div>
              <div class="row"><div><strong>Setting</strong><p>Description</p></div><label class="toggle"><input type="checkbox" aria-label="Setting"><i></i></label></div>
            </div>
            <div class="notice"><Icon name="warning" /><div><strong>Notice</strong><p>Something you should know before you carry on.</p></div></div>
            <div class="modal">
              <strong>Modal title</strong>
              <p>Modal content, with the buttons that go with it.</p>
              <div class="buttons"><button type="button" class="btn second"><span>Cancel</span></button><button type="button" class="btn main"><span>Confirm</span></button></div>
            </div>
            <div v-if="design.mix" class="modal">
              <strong>Remove item?</strong>
              <p>This cannot be undone.</p>
              <div class="buttons"><button type="button" class="btn second"><span>Cancel</span></button><button type="button" class="btn stop"><span>Remove</span></button></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
