<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, ScrollTrigger } from '@/plugins/gsap'
import { MOTION } from '@/motion.config'

const sectionRef = ref(null)
const row1Ref = ref(null)
const row2Ref = ref(null)

const topItems = [
  'Branding & Logo Design',
  'Meta Ad Creatives',
  'Social Media Systems',
  'Shopify & WordPress UI/UX',
  '3D Product Visuals',
  'AI Video & Reels',
]

const bottomItems = [
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Meta Ads Manager',
  'Figma',
  'CapCut',
  'Shopify',
  'WordPress',
  'Canva',
]

let tl1 = null
let tl2 = null
let st = null
let ctx = null

function slowDown() {
  if (tl1) gsap.to(tl1, { timeScale: 0.25, duration: 0.3 })
  if (tl2) gsap.to(tl2, { timeScale: -0.25, duration: 0.3 })
}

function resumeSpeed() {
  if (tl1) gsap.to(tl1, { timeScale: 1, duration: 0.4 })
  if (tl2) gsap.to(tl2, { timeScale: -1, duration: 0.4 })
}

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    tl1 = gsap.to(row1Ref.value, {
      xPercent: -50,
      duration: 24,
      repeat: -1,
      ease: 'none',
    })

    // Row 2 runs opposite direction
    gsap.set(row2Ref.value, { xPercent: -50 })
    tl2 = gsap.to(row2Ref.value, {
      xPercent: 0,
      duration: 28,
      repeat: -1,
      ease: 'none',
    })

    st = ScrollTrigger.create({
      trigger: sectionRef.value,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => {
        tl1?.play()
        tl2?.play()
      },
      onLeave: () => {
        tl1?.pause()
        tl2?.pause()
      },
      onEnterBack: () => {
        tl1?.play()
        tl2?.play()
      },
      onLeaveBack: () => {
        tl1?.pause()
        tl2?.pause()
      },
      onUpdate: (self) => {
        const dir = self.direction || 1
        const velBoost = Math.min(3.5, 1 + Math.abs(self.getVelocity()) / 450)
        if (tl1) gsap.to(tl1, { timeScale: dir * velBoost, duration: 0.25, overwrite: true })
        if (tl2) gsap.to(tl2, { timeScale: -dir * velBoost, duration: 0.25, overwrite: true })
      },
    })
  }, sectionRef.value)
})

onBeforeUnmount(() => {
  st?.kill()
  ctx?.revert()
})
</script>

<template>
  <section
    ref="sectionRef"
    class="relative overflow-hidden border-y border-white/10 bg-[#121215] py-10 md:py-14 select-none"
    aria-label="Services and tools marquee"
    @mouseenter="slowDown"
    @mouseleave="resumeSpeed"
  >
    <!-- Top Row -->
    <div class="overflow-hidden mb-5">
      <div ref="row1Ref" class="flex w-max items-center gap-8 whitespace-nowrap will-change-transform">
        <template v-for="rep in 2" :key="`r1-${rep}`">
          <div
            v-for="(item, idx) in topItems"
            :key="`${rep}-${idx}`"
            class="inline-flex items-center gap-8"
          >
            <span class="font-display text-2xl sm:text-4xl md:text-5xl text-[#F2F2F2] tracking-tight">
              {{ item }}
            </span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#C6FF3D]" aria-hidden="true" />
          </div>
        </template>
      </div>
    </div>

    <!-- Bottom Row -->
    <div class="overflow-hidden">
      <div ref="row2Ref" class="flex w-max items-center gap-8 whitespace-nowrap will-change-transform">
        <template v-for="rep in 2" :key="`r2-${rep}`">
          <div
            v-for="(item, idx) in bottomItems"
            :key="`${rep}-${idx}`"
            class="inline-flex items-center gap-8"
          >
            <span class="font-mono text-sm sm:text-lg uppercase tracking-[0.12em] text-[#9A9AA2]">
              {{ item }}
            </span>
            <span class="text-[#C6FF3D] font-mono text-sm" aria-hidden="true">/</span>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
