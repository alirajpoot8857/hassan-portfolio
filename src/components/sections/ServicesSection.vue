<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from '@/plugins/gsap'
import { SERVICES } from '@/data/profile'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const { setCursor, resetCursor } = useCursor()

const sectionRef = ref(null)
const previewRef = ref(null)
const activeId = ref(SERVICES[0].id)
const hoveredPreview = ref(SERVICES[0].previewImage)
const showPreview = ref(false)

let posX = null
let posY = null
let ctx = null

async function toggleRow(id) {
  activeId.value = activeId.value === id ? '' : id
  const found = SERVICES.find((s) => s.id === id)
  if (found) hoveredPreview.value = found.previewImage
  if (activeId.value) {
    await nextTick()
    if (typeof window !== 'undefined' && !window.matchMedia(MOTION.breakpoints.reducedMotion).matches) {
      const pills = sectionRef.value?.querySelectorAll(`[data-deliverables="${id}"] .srv-pill`)
      if (pills?.length) {
        gsap.fromTo(
          pills,
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.06, ease: 'power3.out' }
        )
      }
    }
  }
}

function onRowEnter(service) {
  hoveredPreview.value = service.previewImage
  showPreview.value = true
  setCursor('link')
}

function onRowLeave() {
  showPreview.value = false
  resetCursor()
}

function onSectionMove(e) {
  if (
    !posX ||
    !posY ||
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }
  posX(e.clientX + 24)
  posY(e.clientY - 90)
}

onMounted(() => {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia(MOTION.breakpoints.reducedMotion).matches
  const isTouch = window.matchMedia('(pointer: coarse)').matches

  if (!reduce && !isTouch && previewRef.value) {
    posX = gsap.quickTo(previewRef.value, 'x', { duration: 0.35, ease: 'power3.out' })
    posY = gsap.quickTo(previewRef.value, 'y', { duration: 0.35, ease: 'power3.out' })
  }

  if (reduce) return

  ctx = gsap.context(() => {
    // Draw service SVG icons on scroll
    const paths = sectionRef.value?.querySelectorAll('.srv-icon-path')
    if (paths?.length) {
      gsap.from(paths, {
        drawSVG: '0%',
        duration: 1.0,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.value,
          start: 'top 78%',
          once: true,
        },
      })
    }
  }, sectionRef.value)
})

onBeforeUnmount(() => {
  ctx?.revert()
})
</script>

<template>
  <section
    id="services"
    ref="sectionRef"
    class="relative bg-[#0B0B0C] py-20 md:py-28 border-t border-white/10"
    @pointermove="onSectionMove"
  >
    <div class="shell">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <SectionHeading number="04" label="Services" title="What I Deliver" />
        <p class="max-w-md text-sm text-[#9A9AA2]">
          Six core capabilities built around clarity, consistency, and measurable creative execution.
        </p>
      </div>

      <div class="divide-y divide-white/10 border-y border-white/10">
        <div
          v-for="service in SERVICES"
          :key="service.id"
          class="group relative overflow-hidden transition-colors"
          @mouseenter="onRowEnter(service)"
          @mouseleave="onRowLeave"
        >
          <!-- Left-to-right accent fill wipe -->
          <div
            class="pointer-events-none absolute inset-0 bg-[#C6FF3D]/[0.06] origin-left transition-transform duration-500 ease-out"
            :class="activeId === service.id ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'"
            aria-hidden="true"
          />

          <button
            type="button"
            class="relative z-10 w-full py-6 md:py-8 px-2 md:px-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left"
            :aria-expanded="activeId === service.id"
            @click="toggleRow(service.id)"
          >
            <div class="flex items-center gap-4 md:gap-7">
              <span class="font-mono text-xs text-[#C6FF3D]">{{ service.number }}</span>

              <!-- Custom Drawable SVG Icon -->
              <svg
                class="w-7 h-7 text-[#C6FF3D] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <template v-if="service.icon === 'branding'">
                  <path class="srv-icon-path" d="M12 3L20 11L11 20L3 12L12 3Z" />
                  <circle class="srv-icon-path" cx="12" cy="11.5" r="2.5" />
                </template>
                <template v-else-if="service.icon === 'social'">
                  <rect class="srv-icon-path" x="3" y="4" width="18" height="16" rx="3" />
                  <path class="srv-icon-path" d="M7 9H17M7 13H13" />
                </template>
                <template v-else-if="service.icon === 'ads'">
                  <path class="srv-icon-path" d="M4 17L10 11L14 14L20 7" />
                  <path class="srv-icon-path" d="M16 7H20V11" />
                </template>
                <template v-else-if="service.icon === 'web'">
                  <rect class="srv-icon-path" x="3" y="4" width="18" height="16" rx="2" />
                  <path class="srv-icon-path" d="M3 9H21M9 9V20" />
                </template>
                <template v-else-if="service.icon === 'product'">
                  <path class="srv-icon-path" d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" />
                  <path class="srv-icon-path" d="M12 12L20 7.5M12 12V21M12 12L4 7.5" />
                </template>
                <template v-else>
                  <rect class="srv-icon-path" x="3" y="5" width="18" height="14" rx="3" />
                  <polygon class="srv-icon-path" points="10,9 16,12 10,15" />
                </template>
              </svg>

              <div>
                <h3 class="font-display text-xl sm:text-2xl md:text-3xl text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors">
                  {{ service.title }}
                </h3>
                <p class="text-sm text-[#9A9AA2] mt-1 max-w-2xl">
                  {{ service.benefit }}
                </p>
              </div>
            </div>

            <span
              class="self-end md:self-center inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 text-[#F2F2F2] transition-transform duration-300 shrink-0"
              :class="activeId === service.id ? 'rotate-45 border-[#C6FF3D] text-[#C6FF3D]' : 'group-hover:border-[#C6FF3D]'"
              aria-hidden="true"
            >
              +
            </span>
          </button>

          <!-- Deliverables Drawer -->
          <div
            v-show="activeId === service.id"
            :data-deliverables="service.id"
            class="relative z-10 px-2 md:px-4 pb-7 pl-12 md:pl-20"
          >
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="font-mono text-[11px] uppercase tracking-[0.08em] text-[#9A9AA2] mr-2">
                Deliverables:
              </span>
              <span
                v-for="item in service.deliverables"
                :key="item"
                class="srv-pill rounded-full border border-[#C6FF3D]/35 bg-[#1B1B1E] px-3.5 py-1.5 font-mono text-xs text-[#F2F2F2]"
              >
                {{ item }}
              </span>
              <RouterLink
                :to="{ path: '/contact', query: { service: service.title } }"
                class="srv-pill ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#C6FF3D] px-4 py-1.5 font-mono text-xs font-semibold text-[#0B0B0C] hover:opacity-90 transition-opacity"
              >
                Book this service →
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating Cursor Preview Image (Desktop only) -->
    <div
      ref="previewRef"
      class="pointer-events-none hidden lg:block fixed top-0 left-0 z-40 w-52 h-52 rounded-xl overflow-hidden border border-white/20 shadow-2xl transition-opacity duration-200"
      :class="showPreview ? 'opacity-100 scale-100' : 'opacity-0 scale-95'"
      aria-hidden="true"
    >
      <img
        :src="hoveredPreview.replace('.jpg', '-800.webp')"
        alt=""
        class="w-full h-full object-cover"
      />
    </div>
  </section>
</template>
