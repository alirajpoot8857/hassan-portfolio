<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { gsap } from '@/plugins/gsap'
import { useLenis } from '@/composables/useLenis'
import { useCursor } from '@/composables/useCursor'
import { PROFILE } from '@/data/profile'
import { MOTION } from '@/motion.config'

const props = defineProps({
  ready: { type: Boolean, default: false },
  menuOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle-menu'])

const route = useRoute()
const { scrollProgress } = useLenis()
const { setCursor, resetCursor } = useCursor()

const headerRef = ref(null)
const navItemsRef = ref(null)
const logoLetters = 'HASSAN RAZA'.split('')
const isHidden = ref(false)
const isScrolled = ref(false)

let lastScrollY = 0
let navAnimated = false

const navLinks = [
  { to: '/works', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

function onScroll() {
  const y = window.scrollY || 0
  isScrolled.value = y > 36
  if (!props.menuOpen && y > 160 && y > lastScrollY + 6) {
    isHidden.value = true
  } else if (y < lastScrollY - 6 || y < 120) {
    isHidden.value = false
  }
  lastScrollY = y
}

function animateNavIn() {
  if (navAnimated || typeof window === 'undefined') return
  navAnimated = true
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return
  const items = navItemsRef.value?.querySelectorAll('.hdr-nav-item')
  if (items?.length) {
    gsap.fromTo(
      items,
      { y: -16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out' }
    )
  }
}

function rollLogo(e) {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return
  const spans = e.currentTarget.querySelectorAll('.logo-char')
  gsap.fromTo(
    spans,
    { yPercent: 0 },
    {
      yPercent: -100,
      duration: 0.25,
      stagger: 0.018,
      ease: 'power2.in',
      yoyo: true,
      repeat: 1,
    }
  )
}

watch(
  () => props.ready,
  (val) => {
    if (val) animateNavIn()
  },
  { immediate: true }
)

watch(
  () => route.fullPath,
  () => {
    isHidden.value = false
    isScrolled.value = false
    lastScrollY = 0
  }
)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  if (props.ready) animateNavIn()
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
  }
})
</script>

<template>
  <header
    ref="headerRef"
    class="fixed top-0 left-0 right-0 z-[60] transition-transform duration-300"
    :class="[
      isHidden ? '-translate-y-full' : 'translate-y-0',
      isScrolled ? 'bg-[#0B0B0C]/85 backdrop-blur-md border-b border-white/10' : 'bg-transparent',
    ]"
  >
    <!-- Scroll Progress Bar -->
    <div
      class="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C6FF3D] origin-left pointer-events-none"
      :style="{ transform: `scaleX(${scrollProgress})` }"
      aria-hidden="true"
    />

    <div
      class="shell flex items-center justify-between transition-all duration-300"
      :class="isScrolled ? 'py-3.5' : 'py-5 md:py-6'"
    >
      <!-- Brand Mark with Rolling Letters -->
      <RouterLink
        to="/"
        class="inline-flex items-center gap-3 group"
        aria-label="Hassan Raza Home"
        @mouseenter="rollLogo($event); setCursor('link')"
        @mouseleave="resetCursor()"
      >
        <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-[#1B1B1E] border border-white/15 font-display text-xs text-[#C6FF3D]">
          HR
        </span>
        <span class="hidden sm:inline-flex overflow-hidden font-display text-sm tracking-[0.06em] uppercase text-[#F2F2F2]">
          <span
            v-for="(c, i) in logoLetters"
            :key="i"
            class="logo-char inline-block will-change-transform"
          >
            {{ c === ' ' ? '\u00a0' : c }}
          </span>
        </span>
      </RouterLink>

      <!-- Desktop Nav + Actions -->
      <nav ref="navItemsRef" class="flex items-center gap-4 md:gap-7" aria-label="Main navigation">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          v-scramble="{ text: link.label, mode: 'hover' }"
          :to="link.to"
          class="hdr-nav-item hidden md:inline-flex u-link font-mono text-xs uppercase tracking-[0.1em] transition-colors"
          :class="route.path.startsWith(link.to) ? 'text-[#C6FF3D]' : 'text-[#F2F2F2]/85 hover:text-[#F2F2F2]'"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          {{ link.label }}
        </RouterLink>

        <a
          v-magnetic
          :href="PROFILE.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="hdr-nav-item hidden sm:inline-flex items-center gap-2 rounded-full bg-[#C6FF3D] px-4 py-2 text-xs font-semibold text-[#0B0B0C] hover:shadow-[0_0_24px_rgba(198,255,61,0.35)] transition-shadow"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span data-magnetic-text class="inline-flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-[#0B0B0C]" />
            WhatsApp
          </span>
        </a>

        <button
          type="button"
          class="hdr-nav-item inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1B1B1E]/80 px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-[#F2F2F2] hover:border-[#C6FF3D] transition-colors"
          :aria-expanded="menuOpen"
          aria-controls="fullscreen-menu"
          @click="emit('toggle-menu')"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span>{{ menuOpen ? 'Close' : 'Menu' }}</span>
          <span class="flex flex-col gap-1 w-3.5" aria-hidden="true">
            <span
              class="block h-[1.5px] bg-current transition-transform duration-300"
              :class="menuOpen ? 'translate-y-[2.75px] rotate-45' : ''"
            />
            <span
              class="block h-[1.5px] bg-current transition-transform duration-300"
              :class="menuOpen ? '-translate-y-[2.75px] -rotate-45' : ''"
            />
          </span>
        </button>
      </nav>
    </div>
  </header>
</template>
