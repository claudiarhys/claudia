<script setup lang="ts">
defineProps<{ site: Record<string, any> }>()

// on the phone the three parts run together on one centred line, with a bar between them
const divider = "phone:before:mr-[0.47rem] phone:before:content-['|']"
</script>

<template>
  <footer
    class="absolute inset-x-0 bottom-0 z-40 flex overflow-hidden bg-flame font-display text-[1.4rem] leading-none font-bold tracking-[0.3rem] text-ink
      phone:relative phone:z-2 phone:block phone:bg-red phone:text-[0.7rem] phone:leading-10"
  >
    <!-- Not fixed to the window: the band lies over the last 48px of the page, which is at least as
         tall as the window (see app.vue). The words sit on the canvas, the band runs edge to edge.
         On the phone it is a thin red band that follows the page instead of lying over it. -->
    <div
      class="mx-auto grid h-48 w-1024 shrink-0 grid-cols-[1fr_auto_1fr] items-center pr-19 pb-[0.35rem] pl-21
        phone:flex phone:h-auto phone:w-auto phone:flex-wrap phone:justify-center phone:gap-x-[0.47rem] phone:pt-[0.314rem] phone:pr-[1.028rem] phone:pb-[0.429rem] phone:pl-[0.972rem]"
    >
      <span>{{ site.footer_left }}</span>
      <!-- a 260-wide box in the middle with the words starting at its left edge, as on the original -->
      <span lang="gd" class="desk:min-w-260" :class="divider">{{ site.footer_center }}</span>
      <span class="text-right" :class="divider">{{ site.footer_right }}</span>
    </div>
  </footer>
</template>
