<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { gsap } from '@/plugins/gsap'
import { PROFILE } from '@/data/profile'
import { MOTION } from '@/motion.config'

const props = defineProps({
  open: { type: Boolean, default: false },
})

const emit = defineEmits(['close'])
const router = useRouter()

const menuRef = ref(null)
const curvePathRef = ref(null)
const previewWrapRef = ref(null)
const activePreview = ref('/assets/gallery/mep-experts-web.jpg')

const menuLinks = [
  { label: 'Home', to: '/', preview: '/assets/gallery/muscletech-creatine.jpg', sub: 'Overview & Selected Cases' },
  { label: 'Works & Gallery', to: '/works', preview: '/assets/gallery/mep-experts-web.jpg', sub: '6 Client Cases · 21 Designs' },
  { label: 'About & Experience', to: '/about', preview: '/assets/hassan.jpg', sub: '6+ Years · AU, US & PK' },
  { label: 'Contact', to: '/contact', preview: '/assets/gallery/tech-product-creatives.jpg', sub: 'WhatsApp & Project Inquiry' },
]

function swapPreview(src) {
  if (activePreview.value === src) return
  activePreview.value = src
  if (previewWrapRef.value && !window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
    gsap.fromTo(
      previewWrapRef.value,
      { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.45, ease: 'power3.out' }
    )
  }
}

function go(to) {
  emit('close')
  router.push(to)
}

function onKeydown(e) {
  if (e.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  async (val) => {
    if (typeof window === 'undefined') return
    if (val) {
      document.body.style.overflow = 'hidden'
      await nextTick()
      if (!window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
        const items = menuRef.value?.querySelectorAll('.menu-link-item')
        gsap.fromTo(menuRef.value, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28 })
        if (curvePathRef.value) {
          gsap.fromTo(
            curvePathRef.value,
            { attr: { d: 'M0,0 L100,0 L100,10 Q50,35 0,10 Z' } },
            { attr: { d: 'M0,0 L100,0 L100,100 Q50,100 0,100 Z' }, duration: 0.65, ease: 'power4.inOut' }
          )
        }
        if (items?.length) {
          gsap.fromTo(
            items,
            { y: 40, rotateX: 48, autoAlpha: 0, transformPerspective: 800 },
            { y: 0, rotateX: 0, autoAlpha: 1, duration: 0.65, stagger: 0.06, delay: 0.12, ease: 'expo.out' }
          )
        }
      }
    } else {
      document.body.style.overflow = ''
    }
  }
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <div
    v-show="open"
    id="fullscreen-menu"
    ref="menuRef"
    class="fixed inset-0 z-[75] overflow-y-auto bg-[#0B0B0C] text-[#F2F2F2]"
    role="dialog"
    aria-modal="true"
    aria-label="Site navigation menu"
  >
    <!-- Curved SVG Curtain Backdrop -->
    <svg
      class="pointer-events-none fixed inset-0 w-full h-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path ref="curvePathRef" d="M0,0 L100,0 L100,100 Q50,100 0,100 Z" fill="#0B0B0C" />
    </svg>

    <div class="relative z-10 shell min-h-screen flex flex-col justify-between pt-28 pb-12">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center my-auto">
        <!-- Left Navigation Links -->
        <nav class="lg:col-span-7 space-y-4" aria-label="Fullscreen menu navigation">
          <p class="font-mono text-xs uppercase tracking-[0.12em] text-[#9A9AA2] mb-6">
            Navigation · Lahore, Pakistan
          </p>
          <button
            v-for="(item, idx) in menuLinks"
            :key="item.to"
            type="button"
            class="menu-link-item group w-full text-left flex items-baseline justify-between gap-4 border-b border-white/10 py-4 transition-colors hover:border-[#C6FF3D]"
            @mouseenter="swapPreview(item.preview)"
            @click="go(item.to)"
          >
            <div class="flex items-baseline gap-4">
              <span class="font-mono text-xs text-[#C6FF3D]">0{{ idx + 1 }}</span>
              <span
                v-scramble="{ text: item.label, mode: 'hover' }"
                class="font-display text-3xl sm:text-5xl md:text-6xl tracking-tight text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors"
              >
                {{ item.label }}
              </span>
            </div>
            <span class="hidden sm:inline font-mono text-xs text-[#9A9AA2] group-hover:text-[#F2F2F2]">
              {{ item.sub }}
            </span>
          </button>
        </nav>

        <!-- Right Clip-Wipe Preview Image -->
        <div class="hidden lg:block lg:col-span-5">
          <div class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-4">
            <div ref="previewWrapRef" class="aspect-square overflow-hidden rounded-xl bg-[#0B0B0C]">
              <img
                :src="activePreview"
                alt="Menu navigation preview"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="mt-4 flex items-center justify-between font-mono text-xs text-[#9A9AA2]">
              <span>{{ PROFILE.shortRole }}</span>
              <span class="text-[#C6FF3D]">6+ Years Exp.</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Links Inside Menu -->
      <div class="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-5 text-sm">
          <a
            :href="PROFILE.whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="u-link text-[#C6FF3D] font-medium"
          >
            WhatsApp: {{ PROFILE.whatsappDisplay }}
          </a>
          <a :href="`mailto:${PROFILE.email}`" class="u-link text-[#F2F2F2]/85">
            {{ PROFILE.email }}
          </a>
        </div>
        <div class="flex flex-wrap items-center gap-5 font-mono text-xs uppercase tracking-[0.08em]">
          <a :href="PROFILE.behanceUrl" target="_blank" rel="noopener noreferrer" class="u-link">Behance</a>
          <a :href="PROFILE.linkedinUrl" target="_blank" rel="noopener noreferrer" class="u-link">LinkedIn</a>
          <a :href="PROFILE.cvUrl" download class="u-link text-[#C6FF3D]">Download CV</a>
        </div>
      </div>
    </div>
  </div>
</template>
