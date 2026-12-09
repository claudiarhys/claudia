<script setup lang="ts">
defineProps<{ site: Record<string, any> }>()

// on the phone the three parts run together on one centred line, with a bar between them
const divider = "phone:before:mr-7 phone:before:content-['|']"
</script>

<template>
  <footer
    class="fixed inset-x-0 bottom-0 z-40 grid h-48 grid-cols-[1fr_auto_1fr] items-center bg-flame px-20 font-display text-[1.4rem] leading-none font-bold tracking-[0.265em] text-ink
      phone:relative phone:z-2 phone:flex phone:h-auto phone:flex-wrap phone:justify-center phone:gap-x-7 phone:px-10 phone:pt-7 phone:pb-9 phone:text-[0.9rem] phone:leading-14 phone:tracking-[0.08rem]"
  >
    <span>{{ site.footer_left }}</span>
    <span lang="gd" :class="divider">{{ site.footer_center }}</span>
    <span class="text-right" :class="divider">{{ site.footer_right }}</span>
  </footer>
</template>
