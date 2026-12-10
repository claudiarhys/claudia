<script setup lang="ts">
// The picture's shape and the gap under it can be set from outside with --card-ratio and --card-gap.
defineProps<{ project: Record<string, any> }>()
</script>

<template>
  <article class="text-center">
    <component
      :is="project.url ? 'a' : 'div'" class="mb-[var(--card-gap,1.1rem)] block aspect-[var(--card-ratio,232/138)] overflow-hidden"
      v-bind="project.url ? { href: project.url, target: '_blank', rel: 'noopener', 'aria-label': `${project.title}: ${project.link_label}` } : {}"
    >
      <Pic class="size-full object-cover object-top transition-transform duration-400 ease-soft [a:hover>&]:scale-103" :image="project.image" :dw="232" :pw="232" />
    </component>
    <h3 class="text-label">{{ project.title }}</h3>
    <!-- line breaks in the role are kept; a role without any is balanced over two lines -->
    <p class="mb-7 text-[0.9rem] leading-10 tracking-normal text-balance whitespace-pre-line text-red phone:leading-12">{{ project.role }}</p>
    <p class="desk:text-link">
      <a v-if="project.url" class="link-dots text-link text-cream" :href="project.url" target="_blank" rel="noopener">{{ project.link_label }}</a>
      <span v-else class="text-link text-cream">{{ project.link_label }}</span>
    </p>
  </article>
</template>
