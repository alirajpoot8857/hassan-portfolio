<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { GALLERY_ITEMS } from '@/data/projects'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const sectionRef = ref(null)
const col1Ref = ref(null)
const col2Ref = ref(null)
const col3Ref = ref(null)

const col1 = GALLERY_ITEMS.slice(0, 4)
const col2 = GALLERY_ITEMS.slice(4, 8)
const col3 = GALLERY_ITEMS.slice(8, 12)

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

      if (desktop && sectionRef.value) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top top',
            end: '+=110%',
            pin: true,
            scrub: 1,
          },
        })
        tl.to(col1Ref.value, { yPercent: -16, ease: 'none' }, 0)
          .to(col2Ref.value, { yPercent: 14, ease: 'none' }, 0)
          .to(col3Ref.value, { yPercent: -20, ease: 'none' }, 0)
      }
    }
  )
})

onBeforeUnmount(() => {
  mm?.revert()
})
</script>

<template>
  <section
    ref="sectionRef"
    class="relative overflow-hidden bg-[#0B0B0C] py-20 lg:py-24 border-t border-white/10"
  >
    <div class="shell mb-10 flex flex-wrap items-end justify-between gap-4">
      <SectionHeading number="01B" label="Visual Showreel" title="Craft Across Channels" />
      <p class="max-w-sm text-sm text-[#9A9AA2]">
        Multi-format deliverables spanning e-commerce listings, social feeds, packaging, and campaign artwork.
      </p>
    </div>

    <div class="shell">
      <div class="relative grid grid-cols-1 sm:grid-cols-3 gap-5 h-[520px] lg:h-[620px] overflow-hidden rounded-2xl border border-white/10 bg-[#121215] p-4">
        <div class="pointer-events-none absolute inset-x-0 top-0 h-20 z-10 bg-gradient-to-b from-[#0B0B0C]/90 to-transparent" aria-hidden="true" />
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 z-10 bg-gradient-to-t from-[#0B0B0C]/90 to-transparent" aria-hidden="true" />
        <div ref="col1Ref" class="space-y-5 will-change-transform">
          <div
            v-for="item in col1"
            :key="item.id"
            class="rounded-xl overflow-hidden border border-white/10 bg-[#1B1B1E]"
            :style="{ aspectRatio: `${item.width} / ${item.height}` }"
          >
            <ResponsiveImage
              :src="item.cover"
              :alt="item.title"
              :width="item.width"
              :height="item.height"
              sizes="(max-width: 640px) 95vw, 30vw"
              reveal
              img-class="w-full h-full object-cover"
            />
          </div>
        </div>

        <div ref="col2Ref" class="hidden sm:block space-y-5 -mt-12 will-change-transform">
          <div
            v-for="item in col2"
            :key="item.id"
            class="rounded-xl overflow-hidden border border-white/10 bg-[#1B1B1E]"
            :style="{ aspectRatio: `${item.width} / ${item.height}` }"
          >
            <ResponsiveImage
              :src="item.cover"
              :alt="item.title"
              :width="item.width"
              :height="item.height"
              sizes="30vw"
              reveal
              img-class="w-full h-full object-cover"
            />
          </div>
        </div>

        <div ref="col3Ref" class="hidden sm:block space-y-5 will-change-transform">
          <div
            v-for="item in col3"
            :key="item.id"
            class="rounded-xl overflow-hidden border border-white/10 bg-[#1B1B1E]"
            :style="{ aspectRatio: `${item.width} / ${item.height}` }"
          >
            <ResponsiveImage
              :src="item.cover"
              :alt="item.title"
              :width="item.width"
              :height="item.height"
              sizes="30vw"
              reveal
              img-class="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
