<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { gsap, Draggable, Observer } from '@/plugins/gsap'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import { MOTION } from '@/motion.config'

const props = defineProps({
  items: { type: Array, required: true },
  activeIndex: { type: Number, default: -1 },
  sourceRect: { type: Object, default: null },
})

const emit = defineEmits(['close', 'update:activeIndex'])

const isOpen = computed(() => props.activeIndex >= 0 && props.activeIndex < props.items.length)
const currentItem = computed(() => (isOpen.value ? props.items[props.activeIndex] : null))

const backdropRef = ref(null)
const stageRef = ref(null)
const mediaWrapRef = ref(null)
const thumbsRef = ref(null)
const isZoomed = ref(false)
let dragInstance = null
let observerInstance = null

function toggleZoom() {
  isZoomed.value = !isZoomed.value
}

function next() {
  if (!props.items.length) return
  emit('update:activeIndex', (props.activeIndex + 1) % props.items.length)
}

function prev() {
  if (!props.items.length) return
  emit('update:activeIndex', (props.activeIndex - 1 + props.items.length) % props.items.length)
}

function close() {
  emit('close')
}

function onKeydown(e) {
  if (!isOpen.value) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowRight') next()
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'z' || e.key === 'Z') toggleZoom()
}

function setupDrag() {
  dragInstance?.kill()
  observerInstance?.kill()
  dragInstance = null
  observerInstance = null
  if (!mediaWrapRef.value || typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  dragInstance = Draggable.create(mediaWrapRef.value, {
    type: 'x',
    inertia: true,
    edgeResistance: 0.7,
    bounds: { minX: -140, maxX: 140 },
    onDragEnd() {
      if (this.x < -55) next()
      else if (this.x > 55) prev()
      gsap.to(mediaWrapRef.value, { x: 0, duration: 0.35, ease: 'power3.out' })
    },
  })[0]

  observerInstance = Observer.create({
    target: backdropRef.value,
    type: 'wheel',
    tolerance: 35,
    onRight: () => prev(),
    onLeft: () => next(),
    preventDefault: false,
  })
}

watch(isOpen, async (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
    await nextTick()
    if (!window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
      gsap.fromTo(backdropRef.value, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
      if (props.sourceRect && mediaWrapRef.value) {
        const dest = mediaWrapRef.value.getBoundingClientRect()
        const dx = props.sourceRect.left + props.sourceRect.width / 2 - (dest.left + dest.width / 2)
        const dy = props.sourceRect.top + props.sourceRect.height / 2 - (dest.top + dest.height / 2)
        const s = Math.max(0.25, Math.min(1, props.sourceRect.width / Math.max(1, dest.width)))
        gsap.fromTo(
          mediaWrapRef.value,
          { x: dx, y: dy, scale: s, autoAlpha: 0.3 },
          { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: MOTION.eases.entrance }
        )
      } else {
        gsap.fromTo(
          stageRef.value,
          { scale: 0.92, autoAlpha: 0, y: 16 },
          { scale: 1, autoAlpha: 1, y: 0, duration: 0.45, ease: MOTION.eases.entrance }
        )
      }
      if (thumbsRef.value) {
        gsap.fromTo(
          thumbsRef.value.children,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.025, ease: 'power3.out' }
        )
      }
    }
    setupDrag()
  } else {
    dragInstance?.kill()
    observerInstance?.kill()
    dragInstance = null
    observerInstance = null
    document.body.style.overflow = ''
  }
})

watch(() => props.activeIndex, async () => {
  isZoomed.value = false
  if (!isOpen.value) return
  await nextTick()
  if (mediaWrapRef.value && !window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
    gsap.fromTo(
      mediaWrapRef.value,
      { scale: 0.96, autoAlpha: 0.4 },
      { scale: 1, autoAlpha: 1, duration: 0.32, ease: 'power3.out' }
    )
  }
  setupDrag()
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  dragInstance?.kill()
  observerInstance?.kill()
  document.body.style.overflow = ''
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen && currentItem"
      ref="backdropRef"
      class="fixed inset-0 z-[90] flex flex-col justify-between bg-[#0B0B0C]/95 backdrop-blur-md p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      :aria-label="currentItem.title"
      @click.self="close"
    >
      <!-- Top Bar -->
      <div class="flex items-center justify-between gap-4 max-w-[1440px] w-full mx-auto">
        <div class="flex items-center gap-3">
          <span class="font-mono text-xs uppercase tracking-[0.1em] text-[#C6FF3D]">
            {{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(items.length).padStart(2, '0') }}
          </span>
          <span
            v-if="currentItem.badgeLabel"
            class="font-mono text-[11px] uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full border border-white/15 text-[#F2F2F2]/80"
          >
            {{ currentItem.badgeLabel }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors"
            :class="isZoomed ? 'border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0C] font-semibold' : 'border-white/15 text-[#F2F2F2] hover:border-[#C6FF3D]'"
            @click="toggleZoom"
          >
            {{ isZoomed ? '1.6x Zoom' : 'Zoom (Z)' }}
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F2F2F2] hover:border-[#C6FF3D] hover:text-[#C6FF3D] transition-colors"
            @click="close"
          >
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
      </div>

      <!-- Main Stage (preserves natural aspect ratio without cropping) -->
      <div
        ref="stageRef"
        class="relative flex-1 min-h-0 flex flex-col lg:flex-row items-center justify-center gap-6 max-w-[1440px] w-full mx-auto my-4"
        @click.self="close"
      >
        <button
          type="button"
          aria-label="Previous piece"
          class="hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 text-[#F2F2F2] hover:border-[#C6FF3D] hover:text-[#C6FF3D] transition-colors shrink-0"
          @click="prev"
        >
          ←
        </button>

        <div
          ref="mediaWrapRef"
          class="relative max-h-[64vh] lg:max-h-[70vh] max-w-full flex items-center justify-center cursor-grab active:cursor-grabbing transition-transform duration-300"
          :class="isZoomed ? 'scale-[1.45] z-20' : 'scale-100'"
          @dblclick="toggleZoom"
        >
          <ResponsiveImage
            :src="currentItem.cover"
            :alt="currentItem.title"
            :width="currentItem.width || 1080"
            :height="currentItem.height || 1080"
            sizes="(max-width: 768px) 95vw, 70vw"
            loading="eager"
            img-class="max-h-[62vh] lg:max-h-[68vh] w-auto h-auto object-contain rounded-lg border border-white/10 shadow-2xl"
          />
        </div>

        <button
          type="button"
          aria-label="Next piece"
          class="hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 text-[#F2F2F2] hover:border-[#C6FF3D] hover:text-[#C6FF3D] transition-colors shrink-0"
          @click="next"
        >
          →
        </button>
      </div>

      <!-- Caption + Thumbnail Strip -->
      <div class="max-w-[1440px] w-full mx-auto space-y-3">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-2 border-t border-white/10 pt-3">
          <div>
            <h3 class="font-display text-lg md:text-2xl text-[#F2F2F2]">{{ currentItem.title }}</h3>
            <p class="text-sm text-[#9A9AA2]">{{ currentItem.description }}</p>
          </div>
          <div class="flex items-center gap-2 md:hidden">
            <button
              type="button"
              class="px-3 py-1.5 rounded-full border border-white/15 text-xs font-mono"
              @click="prev"
            >
              ← Prev
            </button>
            <button
              type="button"
              class="px-3 py-1.5 rounded-full border border-white/15 text-xs font-mono"
              @click="next"
            >
              Next →
            </button>
          </div>
        </div>

        <div ref="thumbsRef" class="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            v-for="(item, idx) in items"
            :key="item.id"
            type="button"
            class="relative shrink-0 w-12 h-12 rounded-md overflow-hidden border transition-all"
            :class="idx === activeIndex ? 'border-[#C6FF3D] scale-105' : 'border-white/10 opacity-55 hover:opacity-100'"
            :aria-label="`View ${item.title}`"
            @click="emit('update:activeIndex', idx)"
          >
            <img
              :src="item.cover.replace('.jpg', '-800.webp')"
              :alt="item.title"
              class="w-full h-full object-cover"
              loading="lazy"
            />
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
