<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '@/plugins/gsap'
import { useLenis } from '@/composables/useLenis'
import { useToast } from '@/composables/useToast'
import { useCursor } from '@/composables/useCursor'
import { PROFILE } from '@/data/profile'
import { MOTION } from '@/motion.config'
import ImageTrail from '@/components/ui/ImageTrail.vue'

const { scrollProgress, scrollTo } = useLenis()
const { showToast } = useToast()
const { setCursor, resetCursor } = useCursor()

const footerRef = ref(null)
const ctaWrapRef = ref(null)
const ctaLettersRef = ref([])
const giantNameRef = ref(null)
const burstContainerRef = ref(null)

const ctaLetters = 'Let’s work together'.split('')
const bigNameLetters = 'HASSAN RAZA'.split('')

const ringRadius = 18
const ringCircumference = 2 * Math.PI * ringRadius
const ringOffset = computed(() => ringCircumference * (1 - Math.min(1, Math.max(0, scrollProgress.value))))

let ctx = null

function copyEmail() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(PROFILE.email)
  }
  showToast('Copied!')
}

function burstBrandShapes(e) {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return
  const host = burstContainerRef.value
  if (!host) return

  const rect = host.getBoundingClientRect()
  const originX = e.clientX ? e.clientX - rect.left : rect.width / 2
  const originY = e.clientY ? e.clientY - rect.top : rect.height / 2

  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('span')
    const isSquare = i % 2 === 0
    dot.className = 'pointer-events-none absolute w-2.5 h-2.5 bg-[#C6FF3D]'
    if (!isSquare) dot.style.borderRadius = '9999px'
    dot.style.left = `${originX}px`
    dot.style.top = `${originY}px`
    host.appendChild(dot)

    const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4
    const dist = 36 + Math.random() * 54
    gsap.fromTo(
      dot,
      { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 },
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        scale: 0,
        opacity: 0,
        rotate: Math.random() * 180,
        duration: 0.65,
        ease: 'power3.out',
        onComplete: () => dot.remove(),
      }
    )
  }
}

function handleCtaProximity(e) {
  if (typeof window === 'undefined') return
  if (
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }

  ctaLettersRef.value.forEach((el) => {
    if (!el) return
    if (!el.__qY) {
      el.__qY = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power2.out' })
      el.__qSY = gsap.quickTo(el, 'scaleY', { duration: 0.22, ease: 'power2.out' })
    }
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
    const influence = Math.max(0, 1 - dist / 180)
    el.__qY(-influence * 14)
    el.__qSY(1 + influence * 0.16)
    el.style.color = influence > 0.35 ? '#C6FF3D' : '#F2F2F2'
  })
}

function resetCtaLetters() {
  ctaLettersRef.value.forEach((el) => {
    if (!el) return
    el.__qY?.(0)
    el.__qSY?.(1)
    el.style.color = '#F2F2F2'
  })
}

function backToTop() {
  scrollTo(0)
}

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    if (ctaWrapRef.value && !window.matchMedia('(pointer: coarse)').matches) {
      const stretchY = gsap.quickTo(ctaWrapRef.value, 'scaleY', { duration: 0.35, ease: 'power3.out' })
      let resetTimer = null
      ScrollTrigger.create({
        trigger: footerRef.value,
        start: 'top bottom',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const stretch = 1 + Math.min(0.14, Math.abs(self.getVelocity()) / 3500)
          stretchY(stretch)
          clearTimeout(resetTimer)
          resetTimer = setTimeout(() => stretchY(1), 120)
        },
      })
    }

    const bigChars = giantNameRef.value?.querySelectorAll('.ftr-big-char')
    if (bigChars?.length) {
      gsap.from(bigChars, {
        yPercent: 115,
        rotate: 4,
        opacity: 0,
        duration: 0.9,
        stagger: 0.035,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: giantNameRef.value,
          start: 'top 92%',
          once: true,
        },
      })
    }
  }, footerRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <footer
    ref="footerRef"
    class="relative lg:sticky lg:bottom-0 lg:z-0 overflow-hidden bg-[#0B0B0C] text-[#F2F2F2] border-t border-white/10 pt-20 md:pt-28 pb-10"
  >
    <ImageTrail :container-ref="footerRef" />

    <div ref="burstContainerRef" class="relative z-10 shell">
      <!-- Top Label -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-10">
        <span
          v-scramble="{ text: '(11) Start A Project', mode: 'reveal' }"
          class="font-mono-label text-[#C6FF3D]"
        >
          (11) Start A Project
        </span>
        <span class="inline-flex items-center gap-2 font-mono text-xs text-[#9A9AA2]">
          <span class="w-2 h-2 rounded-full bg-[#C6FF3D] animate-pulse" />
          {{ PROFILE.availabilityText }}
        </span>
      </div>

      <!-- Giant Interactive CTA Heading -->
      <div
        ref="ctaWrapRef"
        class="mb-10 cursor-default select-none origin-left will-change-transform"
        @pointermove="handleCtaProximity"
        @pointerleave="resetCtaLetters"
      >
        <h2 class="font-display text-[clamp(2.6rem,8.5vw,7.5rem)] leading-[0.95] tracking-tight flex flex-wrap">
          <span
            v-for="(ch, i) in ctaLetters"
            :key="i"
            ref="ctaLettersRef"
            class="inline-block will-change-transform"
          >
            {{ ch === ' ' ? '\u00a0' : ch }}
          </span>
        </h2>
      </div>

      <!-- Primary Conversion Actions -->
      <div class="flex flex-wrap items-center gap-4 pb-16 border-b border-white/10">
        <a
          v-magnetic
          :href="PROFILE.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-accent"
          @click="burstBrandShapes"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span data-magnetic-text class="inline-flex items-center gap-2">
            WhatsApp Hassan
            <span aria-hidden="true">↗</span>
          </span>
        </a>

        <button
          v-magnetic
          type="button"
          class="btn-outline"
          @click="copyEmail(); burstBrandShapes($event)"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span data-magnetic-text>Copy {{ PROFILE.email }}</span>
        </button>

        <a
          v-magnetic
          :href="PROFILE.cvUrl"
          download
          class="btn-outline"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span data-magnetic-text>Download CV (PDF)</span>
        </a>

        <RouterLink
          v-magnetic
          to="/contact"
          class="btn-outline"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          <span data-magnetic-text>Project Brief Form</span>
        </RouterLink>
      </div>

      <!-- Footer Columns -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 py-10 text-sm">
        <div class="md:col-span-5 space-y-2">
          <p class="font-display text-lg text-[#F2F2F2]">{{ PROFILE.name }}</p>
          <p class="text-[#9A9AA2] max-w-sm">{{ PROFILE.title }}</p>
          <p class="font-mono text-xs text-[#9A9AA2]">{{ PROFILE.location }}</p>
        </div>

        <div class="md:col-span-4 space-y-2.5">
          <p class="font-mono text-xs uppercase tracking-[0.1em] text-[#9A9AA2]">Connect</p>
          <div class="flex flex-col items-start gap-2">
            <a :href="PROFILE.whatsappUrl" target="_blank" rel="noopener noreferrer" class="u-link hover:text-[#C6FF3D]">
              WhatsApp · {{ PROFILE.whatsappDisplay }}
            </a>
            <a :href="PROFILE.behanceUrl" target="_blank" rel="noopener noreferrer" class="u-link hover:text-[#C6FF3D]">
              Behance · behance.net/hassan512
            </a>
            <a :href="PROFILE.linkedinUrl" target="_blank" rel="noopener noreferrer" class="u-link hover:text-[#C6FF3D]">
              LinkedIn · ch-hassan-raza
            </a>
          </div>
        </div>

        <div class="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4">
          <button
            type="button"
            class="inline-flex items-center gap-3 group"
            aria-label="Back to top"
            @click="backToTop"
            @mouseenter="setCursor('link')"
            @mouseleave="resetCursor()"
          >
            <span class="font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2] group-hover:text-[#F2F2F2]">
              Back to top
            </span>
            <span class="relative flex items-center justify-center w-11 h-11">
              <svg class="w-11 h-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#C6FF3D"
                  stroke-width="2"
                  stroke-linecap="round"
                  :stroke-dasharray="ringCircumference"
                  :stroke-dashoffset="ringOffset"
                />
              </svg>
              <span class="absolute text-xs text-[#F2F2F2] group-hover:-translate-y-0.5 transition-transform">↑</span>
            </span>
          </button>
          <p class="font-mono text-xs text-[#9A9AA2]">
            Languages: {{ PROFILE.languages.join(' · ') }}
          </p>
        </div>
      </div>

      <!-- Giant Rising Footer Display Wordmark -->
      <div ref="giantNameRef" class="overflow-hidden pt-4 border-t border-white/10 select-none" aria-hidden="true">
        <div class="font-display text-[clamp(2.8rem,12.5vw,11.5rem)] leading-[0.88] tracking-tighter text-[#F2F2F2]/90 flex justify-between">
          <span
            v-for="(ch, idx) in bigNameLetters"
            :key="idx"
            class="ftr-big-char inline-block"
          >
            {{ ch === ' ' ? '\u00a0' : ch }}
          </span>
        </div>
      </div>
    </div>
  </footer>
</template>
