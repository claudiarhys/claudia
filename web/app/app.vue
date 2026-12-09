<script setup lang="ts">
const { site } = await useContent()

const icon = site.favicon ? useImage()(site.favicon.src, { width: 96, height: 96, format: 'png' }) : null
if (icon) prerenderUrls([icon])
useHead({ link: icon ? [{ rel: 'icon', type: 'image/png', href: icon }] : [] })
</script>

<template>
  <div class="shell">
    <SiteNav />
    <NuxtPage />
    <SiteFooter :site="site" />
  </div>
</template>

<style>
.shell { position: relative; min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; }
/* the page fills the window so the phone footer (not fixed there) still sits at the bottom */
.shell > :deep(main) { flex: 1 0 auto; }
</style>
