<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ScrollTrigger } from '@/plugins/gsap'
import { useLenis } from '@/composables/useLenis'
import { useCursor } from '@/composables/useCursor'
import Preloader from '@/components/layout/Preloader.vue'
import PageTransition from '@/components/layout/PageTransition.vue'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import FullscreenMenu from '@/components/layout/FullscreenMenu.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import CustomCursor from '@/components/ui/CustomCursor.vue'
import ToastBanner from '@/components/ui/ToastBanner.vue'

const router = useRouter()
const { initLenis, stopLenis, startLenis, resizeLenis, scrollTo, destroyLenis } = useLenis()
const { resetCursor } = useCursor()

const revealReady = ref(false)
const preloaderActive = ref(false)
const menuOpen = ref(false)
const showGridOverlay = ref(false)
const transitionRef = ref(null)

function onPreloaderStart() {
  preloaderActive.value = true
  stopLenis()
}

function onReveal() {
  revealReady.value = true
}

function onPreloaderDone() {
  preloaderActive.value = false
  startLenis()
  requestAnimationFrame(() => {
    resizeLenis()
    ScrollTrigger.refresh(true)
  })
}

function onKeydown(e) {
  const tag = e.target?.tagName?.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return
  if (e.key === 'h' || e.key === 'H') {
    showGridOverlay.value = !showGridOverlay.value
  }
}

let removeBeforeEach = null
let removeAfterEach = null
let removeOnError = null

onMounted(() => {
  initLenis()
  if (!preloaderActive.value) {
    startLenis()
  }
  window.addEventListener('keydown', onKeydown)
  document.fonts?.ready?.then(() => {
    resizeLenis()
    ScrollTrigger.refresh(true)
  })

  removeBeforeEach = router.beforeEach(async (to, from) => {
    if (from.name && to.path !== from.path && transitionRef.value) {
      menuOpen.value = false
      document.body.style.overflow = ''
      resetCursor()
      stopLenis()
      await transitionRef.value.cover(to.meta?.title || 'Hassan Raza')
    }
    return true
  })

  removeAfterEach = router.afterEach(async (to, from) => {
    if (from.name && to.path !== from.path) {
      await nextTick()
      document.body.style.overflow = ''
      if (!to.hash) {
        window.scrollTo(0, 0)
        scrollTo(0, { immediate: true })
      }
      startLenis()
      await new Promise((r) => setTimeout(r, 90))
      resizeLenis()
      ScrollTrigger.refresh(true)
      await transitionRef.value?.uncover()
    } else {
      requestAnimationFrame(() => {
        resizeLenis()
        ScrollTrigger.refresh()
      })
    }
  })

  removeOnError = router.onError(() => {
    document.body.style.overflow = ''
    transitionRef.value?.resetImmediate()
    startLenis()
  })
})

onBeforeUnmount(() => {
  removeBeforeEach?.()
  removeAfterEach?.()
  removeOnError?.()
  destroyLenis()
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <div class="relative min-h-screen bg-[#0B0B0C] text-[#F2F2F2]">
    <a href="#main-content" class="skip-link">Skip to content</a>

    <div class="grain-overlay" aria-hidden="true" />

    <Preloader @start="onPreloaderStart" @reveal="onReveal" @done="onPreloaderDone" />
    <PageTransition ref="transitionRef" />

    <SiteHeader
      :ready="revealReady"
      :menu-open="menuOpen"
      @toggle-menu="menuOpen = !menuOpen"
    />

    <FullscreenMenu :open="menuOpen" @close="menuOpen = false" />

    <div class="relative z-10 bg-[#0B0B0C] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :reveal-ready="revealReady" />
      </RouterView>
    </div>

    <SiteFooter />

    <CustomCursor />
    <ToastBanner />

    <!-- Easter Egg 12-Col Grid Overlay (press H outside form fields) -->
    <div v-if="showGridOverlay" class="debug-grid-overlay" aria-hidden="true">
      <div class="shell h-full">
        <div class="editorial-grid h-full">
          <div v-for="n in 12" :key="n" class="debug-grid-col" />
        </div>
      </div>
    </div>
  </div>
</template>
