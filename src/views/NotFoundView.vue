<script setup>
import { useHead } from '@unhead/vue'

useHead({
  title: '404 — Page Not Found | Hassan Raza',
})
</script>

<template>
  <main id="main-content" class="min-h-screen flex items-center justify-center bg-[#0B0B0C] px-6 py-32">
    <div class="text-center space-y-6 max-w-xl">
      <p class="font-mono text-xs uppercase tracking-[0.14em] text-[#C6FF3D]">
        Missing Layer / Unlinked Artboard
      </p>
      <h1
        v-scramble="{ text: '404', mode: 'both' }"
        class="font-display text-[clamp(5rem,18vw,11rem)] leading-none text-[#F2F2F2]"
      >
        404
      </h1>
      <p class="text-base text-[#9A9AA2]">
        That route is outside the canvas. Jump back to Hassan’s selected work or start a conversation directly.
      </p>
      <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
        <RouterLink v-magnetic to="/" class="btn-accent">
          <span data-magnetic-text>Back to Home →</span>
        </RouterLink>
        <RouterLink v-magnetic to="/works" class="btn-outline">
          <span data-magnetic-text>View Portfolio</span>
        </RouterLink>
      </div>
    </div>
  </main>
</template>
