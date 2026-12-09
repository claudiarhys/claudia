<script setup lang="ts">
// Minimal Portable Text renderer: paragraphs, line breaks, links, and the red accent
// (the CMS editor's "italic" button marks accent text).
const props = defineProps<{ blocks?: any[] }>()

const paragraphs = computed(() => (props.blocks ?? [])
  .filter(b => b?._type === 'block')
  .map((b) => {
    const links = Object.fromEntries((b.markDefs ?? []).filter((d: any) => d._type === 'link').map((d: any) => [d._key, d.href || d.url]))
    return (b.children ?? []).map((s: any) => {
      const marks: string[] = s.marks ?? []
      const href = marks.map(m => links[m]).find(Boolean)
      return { text: s.text ?? '', accent: marks.includes('em') || marks.includes('strong'), href }
    })
  }))
</script>

<template>
  <div class="rich">
    <p v-for="(spans, i) in paragraphs" :key="i">
      <template v-for="(s, j) in spans" :key="j">
        <a v-if="s.href" :href="s.href" :class="{ accent: s.accent }" target="_blank" rel="noopener">{{ s.text }}</a>
        <span v-else-if="s.accent" class="accent">{{ s.text }}</span>
        <template v-else>{{ s.text }}</template>
      </template>
    </p>
  </div>
</template>
