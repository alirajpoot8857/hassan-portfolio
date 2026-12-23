<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { gsap, Flip, ScrollTrigger } from '@/plugins/gsap'
import { FILTER_CATEGORIES, GALLERY_ITEMS } from '@/data/projects'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import GalleryLightbox from '@/components/ui/GalleryLightbox.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const props = defineProps({
  showHeader: { type: Boolean, default: true },
  limit: { type: Number, default: 0 },
})

const { setCursor, resetCursor } = useCursor()

const activeCategory = ref('All')
const gridRef = ref(null)
const lightboxIndex = ref(-1)
const sourceRect = ref(null)

const filteredItems = computed(() => {
  const list =
    activeCategory.value === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category.includes(activeCategory.value))
  return props.limit > 0 ? list.slice(0, props.limit) : list
})

let skewTrigger = null
let skewQuick = null
let ctx = null

async function selectCategory(cat) {
  if (cat === activeCategory.value) return
  const reduce =
    typeof window !== 'undefined' && window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const cards = gridRef.value ? Array.from(gridRef.value.querySelectorAll('.gal-card')) : []
  const state = !reduce && cards.length ? Flip.getState(cards) : null

  activeCategory.value = cat
  await nextTick()

  if (state && gridRef.value) {
    Flip.from(state, {
      duration: 0.55,
      ease: 'power3.out',
      stagger: 0.025,
      absolute: false,
      onEnter: (els) =>
        gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.4 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.25 }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }
}

function openLightbox(idx, e) {
  resetCursor()
  const rect = e?.currentTarget?.getBoundingClientRect()
  sourceRect.value = rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : null
  lightboxIndex.value = idx
}

onMounted(() => {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const isTouch = window.matchMedia('(pointer: coarse)').matches
  if (reduce) return

  ctx = gsap.context(() => {
    const cards = gridRef.value?.querySelectorAll('.gal-card')
    if (cards?.length) {
      gsap.from(cards, {
        y: 34,
        autoAlpha: 0,
        duration: 0.52,
        stagger: 0.025,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridRef.value,
          start: 'top 90%',
          once: true,
        },
      })
    }

    if (!isTouch && gridRef.value) {
      skewQuick = gsap.quickTo(gridRef.value, 'skewY', {
        duration: MOTION.durations.skewReset,
        ease: 'power3.out',
      })
      let resetTimer = null
      skewTrigger = ScrollTrigger.create({
        trigger: gridRef.value,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity()
          const clamped = gsap.utils.clamp(-MOTION.skew.maxDeg, MOTION.skew.maxDeg, v / 420)
          skewQuick(clamped)
          clearTimeout(resetTimer)
          resetTimer = setTimeout(() => skewQuick?.(0), 120)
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
  <section id="design-gallery" class="relative bg-[#0B0B0C] py-20 md:py-28 border-t border-white/10">
    <div class="shell">
      <div v-if="showHeader" class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <SectionHeading number="02" label="Design Gallery" title="Visuals, Listings & Concepts" />
        <p class="max-w-md text-sm text-[#9A9AA2]">
          Every piece is shown at its natural aspect ratio without cropping. Click any artwork to open the interactive lightbox.
        </p>
      </div>

      <!-- Filter Chips + Live Count -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter gallery by category">
          <button
            v-for="cat in FILTER_CATEGORIES"
            :key="cat"
            v-scramble="{ text: cat, mode: 'hover' }"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat"
            class="px-4 py-2 rounded-full font-mono text-xs uppercase tracking-[0.06em] border transition-colors"
            :class="
              activeCategory === cat
                ? 'bg-[#C6FF3D] text-[#0B0B0C] border-[#C6FF3D] font-semibold'
                : 'bg-[#1B1B1E] text-[#F2F2F2]/80 border-white/12 hover:border-[#C6FF3D]/60'
            "
            @click="selectCategory(cat)"
            @mouseenter="setCursor('link')"
            @mouseleave="resetCursor()"
          >
            {{ cat }}
          </button>
        </div>

        <span class="font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2] tabular-nums">
          Showing <strong class="text-[#C6FF3D]">{{ filteredItems.length }}</strong> / {{ GALLERY_ITEMS.length }}
        </span>
      </div>

      <!-- Masonry-style CSS Columns preserving natural aspect ratio without cropping -->
      <div
        ref="gridRef"
        class="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6 will-change-transform"
      >
        <article
          v-for="(item, idx) in filteredItems"
          :key="item.id"
          :data-flip-id="item.id"
          class="gal-card break-inside-avoid group relative rounded-2xl border border-white/10 bg-[#1B1B1E] overflow-hidden cursor-pointer transition-colors hover:border-[#C6FF3D]/55"
          @click="openLightbox(idx, $event)"
          @mouseenter="setCursor('view', 'VIEW')"
          @mouseleave="resetCursor()"
        >
          <!-- Natural aspect ratio container -->
          <div
            class="relative w-full overflow-hidden bg-[#121215]"
            :style="{ aspectRatio: `${item.width} / ${item.height}` }"
          >
            <ResponsiveImage
              :src="item.cover"
              :alt="item.title"
              :width="item.width"
              :height="item.height"
              sizes="(max-width: 640px) 95vw, (max-width: 1024px) 48vw, 32vw"
              reveal
              img-class="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />

            <span
              class="absolute top-3 right-3 font-mono text-[10px] uppercase tracking-[0.08em] px-2.5 py-1 rounded-full border"
              :class="
                item.isConcept
                  ? 'bg-black/85 text-[#F2F2F2]/85 border-white/15'
                  : 'bg-[#C6FF3D] text-[#0B0B0C] border-[#C6FF3D] font-semibold'
              "
            >
              {{ item.badgeLabel }}
            </span>

            <span
              class="pointer-events-none absolute bottom-3 right-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 rounded-full bg-[#0B0B0C]/90 border border-[#C6FF3D]/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#C6FF3D]"
            >
              Inspect ↗
            </span>
          </div>

          <div class="p-4 md:p-5 space-y-2">
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="cat in item.category"
                :key="cat"
                class="font-mono text-[10px] uppercase tracking-[0.06em] text-[#C6FF3D]"
              >
                {{ cat }}
              </span>
            </div>
            <h3 class="font-display text-lg text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors">
              {{ item.title }}
            </h3>
            <p class="text-xs text-[#9A9AA2] leading-relaxed">
              {{ item.description }}
            </p>
          </div>
        </article>
      </div>
    </div>

    <GalleryLightbox
      :items="filteredItems"
      :active-index="lightboxIndex"
      :source-rect="sourceRect"
      @update:active-index="lightboxIndex = $event"
      @close="lightboxIndex = -1"
    />
  </section>
</template>
