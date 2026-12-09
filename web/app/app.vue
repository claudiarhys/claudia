<script setup lang="ts">
const { site } = await useContent()

const icon = site.favicon ? useImage()(site.favicon.src, { width: 96, height: 96, format: 'png' }) : null
if (icon) prerenderUrls([icon])
useHead({ link: icon ? [{ rel: 'icon', type: 'image/png', href: icon }] : [] })

// the unlinked portfolio page is its own little world: no site navigation or footer
const route = useRoute()
const bare = computed(() => route.path.startsWith('/portfolio'))
</script>

<template>
  <!-- the page (main) fills the window, so the footer sits at the bottom of a short page and at the end of a long one -->
  <div class="relative flex min-h-dvh flex-col [&>main]:shrink-0 [&>main]:grow">
    <!-- v-show, not v-if: the page transition needs its neighbours to stay in the DOM -->
    <SiteNav v-show="!bare" />
    <NuxtPage />
    <SiteFooter v-show="!bare" :site="site" />
  </div>
</template>
