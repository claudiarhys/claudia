<script setup lang="ts">
defineProps<{ project: Record<string, any> }>()
</script>

<template>
  <article class="card">
    <component
      :is="project.url ? 'a' : 'div'" class="card__shot"
      v-bind="project.url ? { href: project.url, target: '_blank', rel: 'noopener', 'aria-label': `${project.title}: ${project.link_label}` } : {}"
    >
      <Pic :image="project.image" :dw="232" :pw="232" />
    </component>
    <h3 class="t-label">{{ project.title }}</h3>
    <p class="card__role accent">{{ project.role }}</p>
    <a v-if="project.url" class="t-link" :href="project.url" target="_blank" rel="noopener">{{ project.link_label }}</a>
    <span v-else class="t-link">{{ project.link_label }}</span>
  </article>
</template>

<style scoped>
.card { text-align: center; }
.card__shot { display: block; aspect-ratio: 232 / 138; overflow: hidden; margin-bottom: 1.1rem; }
.card__shot :deep(img) { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: transform 0.4s var(--ease); }
a.card__shot:hover :deep(img) { transform: scale(1.03); }
.card__role { font-size: 0.9rem; line-height: 1.2rem; letter-spacing: 0; margin-bottom: 0.7rem; text-wrap: balance; }
</style>
