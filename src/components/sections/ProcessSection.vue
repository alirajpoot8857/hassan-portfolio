<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { PROCESS_STEPS } from '@/data/profile'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const sectionRef = ref(null)
const cardsRef = ref([])
const pathRef = ref(null)

let mm = null

onMounted(() => {
  if (typeof window === 'undefined') return
  mm = gsap.matchMedia()
  mm.add(
    {
      desktop: '(min-width: 1024px)',
      reduce: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { desktop, reduce } = context.conditions
      if (reduce) return

      if (pathRef.value) {
        gsap.fromTo(
          pathRef.value,
          { drawSVG: '0%' },
          {
            drawSVG: '100%',
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.value,
              start: 'top 70%',
              end: 'bottom 70%',
              scrub: true,
            },
          }
        )
      }

      if (desktop) {
        cardsRef.value.forEach((card, idx) => {
          if (!card || idx === cardsRef.value.length - 1) return
          gsap.to(card, {
            scale: 0.94 - (cardsRef.value.length - 1 - idx) * 0.015,
            opacity: 0.85,
            ease: 'none',
            scrollTrigger: {
              trigger: cardsRef.value[idx + 1],
              start: 'top 80%',
              end: 'top 25%',
              scrub: true,
            },
          })
        })
      }
    }
  )
})

onBeforeUnmount(() => {
  mm?.revert()
})
</script>

<template>
  <section id="process" ref="sectionRef" class="relative bg-[#0B0B0C] py-20 md:py-28 border-t border-white/10">
    <div class="shell">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <SectionHeading number="06" label="Process" title="From Brief To Launch" />

        <!-- Drawn Connecting SVG Path -->
        <svg class="hidden md:block w-64 h-10 text-[#C6FF3D]" viewBox="0 0 260 40" fill="none" aria-hidden="true">
          <path
            ref="pathRef"
            d="M8 20 C60 4, 85 36, 130 20 C175 4, 200 36, 252 20"
            stroke="#C6FF3D"
            stroke-width="2"
            stroke-linecap="round"
          />
          <circle cx="8" cy="20" r="3.5" fill="#C6FF3D" />
          <circle cx="90" cy="22" r="3.5" fill="#C6FF3D" />
          <circle cx="170" cy="18" r="3.5" fill="#C6FF3D" />
          <circle cx="252" cy="20" r="3.5" fill="#C6FF3D" />
        </svg>
      </div>

      <!-- Stacking Cards -->
      <div class="max-w-4xl mx-auto space-y-6">
        <article
          v-for="(item, idx) in PROCESS_STEPS"
          :key="item.step"
          ref="cardsRef"
          class="lg:sticky rounded-2xl border border-white/12 bg-[#1B1B1E] p-7 md:p-10 shadow-2xl will-change-transform"
          :style="{ top: `${96 + idx * 24}px` }"
        >
          <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
            <span class="font-display text-4xl md:text-5xl text-[#C6FF3D]">{{ item.step }}</span>
            <span class="font-mono text-xs uppercase tracking-[0.1em] text-[#9A9AA2]">
              Stage {{ idx + 1 }} of 4
            </span>
          </div>

          <h3 class="font-display text-2xl md:text-4xl text-[#F2F2F2]">
            {{ item.title }}
          </h3>
          <p class="mt-3 text-base md:text-lg text-[#F2F2F2]/90">
            {{ item.summary }}
          </p>
          <p class="mt-2 text-sm text-[#9A9AA2] leading-relaxed">
            {{ item.detail }}
          </p>
        </article>
      </div>
    </div>
  </section>
</template>
