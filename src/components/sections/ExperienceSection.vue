<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { EXPERIENCE } from '@/data/profile'
import { MOTION } from '@/motion.config'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const sectionRef = ref(null)
const lineRef = ref(null)
const dotRef = ref(null)
const cardsRef = ref([])

let ctx = null

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    if (lineRef.value) {
      gsap.fromTo(
        lineRef.value,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: true,
          },
        }
      )
    }

    if (dotRef.value) {
      gsap.to(dotRef.value, {
        top: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.value,
          start: 'top 65%',
          end: 'bottom 75%',
          scrub: true,
        },
      })
    }

    cardsRef.value.forEach((card, idx) => {
      if (!card) return
      const isLeft = idx % 2 === 0
      gsap.from(card, {
        x: isLeft ? -36 : 36,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 84%',
          once: true,
        },
      })
    })
  }, sectionRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="experience" ref="sectionRef" class="relative bg-[#0B0B0C] py-20 md:py-28 border-t border-white/10">
    <div class="shell">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <SectionHeading number="05" label="Experience" title="6+ Years Across International Teams" />
        <p class="max-w-md text-sm text-[#9A9AA2]">
          Remote creative leadership, Meta Ads execution, and client coordination across Australia, the USA, and Pakistan.
        </p>
      </div>

      <div class="relative max-w-5xl mx-auto">
        <!-- Center Vertical Timeline Line (Desktop) / Left Line (Mobile) -->
        <div class="absolute left-3 md:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-white/10">
          <div ref="lineRef" class="w-full h-full bg-[#C6FF3D] origin-top" />
          <div
            ref="dotRef"
            class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#C6FF3D] shadow-[0_0_20px_#C6FF3D]"
            aria-hidden="true"
          />
        </div>

        <div class="space-y-10 md:space-y-12">
          <article
            v-for="(item, idx) in EXPERIENCE"
            :key="item.id"
            ref="cardsRef"
            class="relative pl-10 md:pl-0 md:grid md:grid-cols-2 md:gap-12 items-start"
          >
            <div
              class="rounded-2xl border p-6 md:p-7 transition-transform duration-300"
              :class="[
                idx % 2 === 0 ? 'md:col-start-1' : 'md:col-start-2',
                item.isPresent
                  ? 'border-[#C6FF3D]/55 bg-[#1B1B1E] scale-[1.01] shadow-[0_0_40px_rgba(198,255,61,0.06)]'
                  : 'border-white/10 bg-[#151518]',
              ]"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span class="font-mono text-xs text-[#9A9AA2]">{{ item.period }}</span>
                <span
                  v-if="item.isPresent"
                  class="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0B0B0C]"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-[#0B0B0C] animate-pulse" />
                  Present
                </span>
              </div>

              <h3 class="font-display text-xl md:text-2xl text-[#F2F2F2]">
                {{ item.role }}
              </h3>
              <p class="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-[#C6FF3D]">
                {{ item.company }} · {{ item.location }}
              </p>

              <ul class="mt-4 space-y-2 text-sm text-[#9A9AA2] leading-relaxed list-disc pl-4">
                <li v-for="(bullet, bIdx) in item.bullets" :key="bIdx">
                  {{ bullet }}
                </li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
