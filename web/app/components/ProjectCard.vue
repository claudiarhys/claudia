<script setup lang="ts">
defineProps<{ project: Record<string, any> }>()
</script>

<template>
  <article class="text-center">
    <component
      :is="project.url ? 'a' : 'div'" class="mb-11 block aspect-232/138 overflow-hidden"
      v-bind="project.url ? { href: project.url, target: '_blank', rel: 'noopener', 'aria-label': `${project.title}: ${project.link_label}` } : {}"
    >
      <Pic class="size-full object-cover object-top transition-transform duration-400 ease-soft [a:hover>&]:scale-103" :image="project.image" :dw="232" :pw="232" />
    </component>
    <h3 class="text-label">{{ project.title }}</h3>
    <p class="mb-7 text-[0.9rem] leading-12 tracking-normal text-balance text-red">{{ project.role }}</p>
    <a v-if="project.url" class="link-dotted text-link text-cream" :href="project.url" target="_blank" rel="noopener">{{ project.link_label }}</a>
    <span v-else class="text-link text-cream">{{ project.link_label }}</span>
  </article>
</template>
