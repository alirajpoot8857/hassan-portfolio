<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { gsap, Draggable, Flip } from '@/plugins/gsap'
import { TOOL_ITEMS } from '@/data/profile'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const { setCursor, resetCursor } = useCursor()

const sectionRef = ref(null)
const gridRef = ref(null)
const activeTooltip = ref('')
const activeToolCat = ref('All')
const toolCategories = ['All', 'Design', 'Marketing', 'Web', 'AI & Video']

const visibleTools = computed(() =>
  activeToolCat.value === 'All'
    ? TOOL_ITEMS
    : TOOL_ITEMS.filter((t) => t.category === activeToolCat.value)
)

let dragInstances = []
let ctx = null

function setupDraggables() {
  dragInstances.forEach((d) => d.kill())
  dragInstances = []
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const isTouch = window.matchMedia('(pointer: coarse)').matches
  if (reduce || isTouch || !window.matchMedia('(min-width: 1024px)').matches) return

  const cards = gridRef.value?.querySelectorAll('.tool-card')
  if (!cards?.length) return

  dragInstances = Draggable.create(cards, {
    type: 'x,y',
    inertia: true,
    edgeResistance: 0.75,
    onDragStart() {
      setCursor('drag', 'DRAG')
    },
    onDragEnd() {
      resetCursor()
      gsap.to(this.target, {
        x: 0,
        y: 0,
        duration: 0.75,
        ease: 'elastic.out(1, 0.45)',
      })
    },
  })
}

async function selectToolCategory(cat) {
  if (cat === activeToolCat.value) return
  const reduce =
    typeof window !== 'undefined' && window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const cards = gridRef.value ? Array.from(gridRef.value.querySelectorAll('.tool-card')) : []
  const state = !reduce && cards.length ? Flip.getState(cards) : null

  activeToolCat.value = cat
  await nextTick()

  if (state && gridRef.value) {
    Flip.from(state, {
      duration: 0.48,
      ease: 'power3.out',
      stagger: 0.025,
      onEnter: (els) => gsap.fromTo(els, { scale: 0.9, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35 }),
      onLeave: (els) => gsap.to(els, { scale: 0.9, autoAlpha: 0, duration: 0.25 }),
      onComplete: setupDraggables,
    })
  } else {
    setupDraggables()
  }
}

onMounted(() => {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  if (reduce) return

  ctx = gsap.context(() => {
    const cards = gridRef.value?.querySelectorAll('.tool-card')
    if (cards?.length) {
      gsap.from(cards, {
        y: -28,
        scale: 0.85,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.045,
        ease: MOTION.eases.pop,
        scrollTrigger: {
          trigger: gridRef.value,
          start: 'top 84%',
          once: true,
        },
      })
      setupDraggables()
    }
  }, sectionRef.value)
})

onBeforeUnmount(() => {
  dragInstances.forEach((d) => d.kill())
  dragInstances = []
  ctx?.revert()
})
</script>

<template>
  <section id="tools" ref="sectionRef" class="relative bg-[#0B0B0C] py-20 md:py-28 border-t border-white/10">
    <div class="shell">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <SectionHeading number="07" label="Toolkit" title="Daily Creative Stack" />

        <p class="font-mono text-xs text-[#9A9AA2] uppercase tracking-[0.08em] md:w-80 md:text-right min-h-[2.4rem] flex items-end md:justify-end">
          {{ activeTooltip || 'Hover, filter, or drag cards on desktop — zero skill bars' }}
        </p>
      </div>

      <!-- Tool Category Filter Chips -->
      <div class="flex flex-wrap items-center gap-2 mb-8">
        <button
          v-for="cat in toolCategories"
          :key="cat"
          v-scramble="{ text: cat, mode: 'hover' }"
          type="button"
          class="px-3.5 py-1.5 rounded-full font-mono text-xs uppercase tracking-[0.07em] border transition-colors"
          :class="
            activeToolCat === cat
              ? 'bg-[#C6FF3D] text-[#0B0B0C] border-[#C6FF3D] font-semibold'
              : 'bg-[#1B1B1E] text-[#F2F2F2]/80 border-white/12 hover:border-[#C6FF3D]/60'
          "
          @click="selectToolCategory(cat)"
          @mouseenter="setCursor('link')"
          @mouseleave="resetCursor()"
        >
          {{ cat }}
        </button>
      </div>

      <div ref="gridRef" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        <div
          v-for="tool in visibleTools"
          :key="tool.id"
          v-magnetic="{ strength: 0.18 }"
          :data-flip-id="tool.id"
          class="tool-card group relative rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 transition-colors hover:border-[#C6FF3D]/60 lg:cursor-grab active:lg:cursor-grabbing select-none"
          @mouseenter="activeTooltip = tool.note; setCursor('drag', 'DRAG')"
          @mouseleave="activeTooltip = ''; resetCursor()"
        >
          <div data-magnetic-text class="flex items-start justify-between gap-4">
            <div>
              <span class="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9A9AA2]">
                {{ tool.category }}
              </span>
              <h3 class="mt-1 font-display text-xl text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors">
                {{ tool.name }}
              </h3>
              <p class="mt-2 text-xs text-[#9A9AA2]">
                {{ tool.note }}
              </p>
            </div>
            <span class="flex items-center justify-center w-11 h-11 rounded-xl border border-white/12 bg-[#0B0B0C] font-display text-sm text-[#C6FF3D] shrink-0">
              {{ tool.short }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
