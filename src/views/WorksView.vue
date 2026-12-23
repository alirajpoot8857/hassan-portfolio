<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { gsap, ScrollTrigger } from '@/plugins/gsap'

useHead({
  title: 'Works & Design Gallery | Hassan Raza',
  meta: [
    {
      name: 'description',
      content: 'Client case studies and 21 graphic design, product listing, branding, and social media creative pieces by Hassan Raza.',
    },
  ],
})
import { CLIENT_PROJECTS } from '@/data/projects'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import TypographicCover from '@/components/ui/TypographicCover.vue'
import ImageTrail from '@/components/ui/ImageTrail.vue'
import DesignGallerySection from '@/components/sections/DesignGallerySection.vue'

const router = useRouter()
const { setCursor, resetCursor } = useCursor()

const headerRef = ref(null)
const gridRef = ref(null)
let ctx = null
let skewTrigger = null

onMounted(() => {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const isTouch = window.matchMedia('(pointer: coarse)').matches
  if (reduce) return

  ctx = gsap.context(() => {
    const cards = gridRef.value?.querySelectorAll('.wk-card')
    if (cards?.length) {
      gsap.from(cards, {
        y: 30,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: 'power3.out',
      })
    }

    if (!isTouch && gridRef.value) {
      const skewQuick = gsap.quickTo(gridRef.value, 'skewY', {
        duration: MOTION.durations.skewReset,
        ease: 'power3.out',
      })
      let timer = null
      skewTrigger = ScrollTrigger.create({
        trigger: gridRef.value,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const clamped = gsap.utils.clamp(-MOTION.skew.maxDeg, MOTION.skew.maxDeg, self.getVelocity() / 420)
          skewQuick(clamped)
          clearTimeout(timer)
          timer = setTimeout(() => skewQuick(0), 120)
        },
      })
    }
  }, gridRef.value)
})

onBeforeUnmount(() => {
  skewTrigger?.kill()
  ctx?.revert()
})
</script>

<template>
  <main id="main-content" class="pt-28 md:pt-36 bg-[#0B0B0C] min-h-screen">
    <!-- Header with Image Trail -->
    <section ref="headerRef" class="relative overflow-hidden pb-14 border-b border-white/10">
      <ImageTrail :container-ref="headerRef" />
      <div class="relative z-10 shell">
        <span
          v-scramble="{ text: '(Works) Complete Archive', mode: 'reveal' }"
          class="font-mono-label text-[#C6FF3D] block mb-3"
        >
          (Works) Complete Archive
        </span>
        <h1 class="font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.96] text-[#F2F2F2] max-w-4xl">
          Client Case Studies &amp; Visual Gallery
        </h1>
        <p class="mt-4 max-w-2xl text-[#9A9AA2] text-base md:text-lg">
          6 featured client engagements alongside 21 design, product listing, branding, and social creative works.
        </p>
      </div>
    </section>

    <!-- 6 Client Projects Grid -->
    <section class="shell py-16 md:py-20">
      <div class="flex items-end justify-between gap-4 mb-10">
        <h2 class="font-display text-2xl md:text-4xl text-[#F2F2F2]">Featured Client Projects</h2>
        <span class="font-mono text-xs text-[#9A9AA2]">{{ CLIENT_PROJECTS.length }} Projects</span>
      </div>

      <div ref="gridRef" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 will-change-transform">
        <article
          v-for="project in CLIENT_PROJECTS"
          :key="project.id"
          class="wk-card group rounded-2xl border border-white/10 bg-[#1B1B1E] p-4 flex flex-col justify-between cursor-pointer hover:border-[#C6FF3D]/55 transition-colors"
          @click="resetCursor(); router.push(`/works/${project.slug}`)"
          @mouseenter="setCursor('view', 'VIEW')"
          @mouseleave="resetCursor()"
        >
          <div class="aspect-[4/3] rounded-xl overflow-hidden bg-[#111114] mb-4">
            <ResponsiveImage
              v-if="project.cover"
              :src="project.cover"
              :alt="project.title"
              :width="project.coverWidth || 1080"
              :height="project.coverHeight || 1080"
              sizes="(max-width: 768px) 95vw, (max-width: 1024px) 48vw, 32vw"
              img-class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <TypographicCover
              v-else
              :title="project.title"
              :subtitle="project.subtitle"
              :categories="project.category"
              :shape="project.accentShape"
              :live-url="project.liveUrl"
              compact
            />
          </div>

          <div class="space-y-3">
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="cat in project.category"
                :key="cat"
                class="font-mono text-[10px] uppercase tracking-[0.06em] text-[#C6FF3D]"
              >
                {{ cat }}
              </span>
            </div>
            <h3 class="font-display text-2xl text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors">
              {{ project.title }}
            </h3>
            <p class="text-xs text-[#9A9AA2] leading-relaxed">{{ project.workDone }}</p>
            <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
              <span class="text-[#F2F2F2]/75">{{ project.role }}</span>
              <span class="text-[#C6FF3D]">View Case →</span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Full 21-item Filterable Gallery -->
    <DesignGallerySection />
  </main>
</template>
