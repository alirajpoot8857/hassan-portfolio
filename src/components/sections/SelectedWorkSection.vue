<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { gsap, ScrollTrigger, SplitText } from '@/plugins/gsap'
import { CLIENT_PROJECTS } from '@/data/projects'
import { MOTION } from '@/motion.config'
import { useCursor } from '@/composables/useCursor'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import TypographicCover from '@/components/ui/TypographicCover.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const router = useRouter()
const { setCursor, resetCursor } = useCursor()

const sectionRef = ref(null)
const trackRef = ref(null)
const progressBarRef = ref(null)
const activeIndex = ref(1)

let mm = null

function onCardTilt(e) {
  if (
    typeof window === 'undefined' ||
    window.matchMedia(MOTION.breakpoints.reducedMotion).matches ||
    window.matchMedia('(pointer: coarse)').matches
  ) {
    return
  }
  const card = e.currentTarget
  if (!card.__tiltReady) {
    card.__tiltReady = true
    gsap.set(card, { transformPerspective: 900 })
    card.__rx = gsap.quickTo(card, 'rotateX', { duration: 0.25, ease: 'power2.out' })
    card.__ry = gsap.quickTo(card, 'rotateY', { duration: 0.25, ease: 'power2.out' })
  }
  const rect = card.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  const glare = card.querySelector('.sw-glare')

  card.__ry(nx * 8)
  card.__rx(-ny * 8)

  if (glare) {
    glare.style.opacity = '0.35'
    glare.style.background = `radial-gradient(circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, rgba(198,255,61,0.22), transparent 60%)`
  }
}

function onCardEnter(e) {
  setCursor('view', 'VIEW')
  if (typeof window === 'undefined' || window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return
  const titleEl = e.currentTarget.querySelector('.sw-card-title')
  if (titleEl) {
    if (!titleEl.__split) {
      titleEl.__split = SplitText.create(titleEl, { type: 'chars' })
    }
    gsap.fromTo(
      titleEl.__split.chars,
      { y: 0 },
      { y: -5, duration: 0.22, stagger: 0.015, yoyo: true, repeat: 1, ease: 'power2.out' }
    )
  }
  const tags = e.currentTarget.querySelectorAll('.sw-tool-chip')
  if (tags.length) {
    gsap.fromTo(
      tags,
      { y: 6, autoAlpha: 0.65 },
      { y: 0, autoAlpha: 1, duration: 0.28, stagger: 0.03, ease: 'power2.out' }
    )
  }
}

function onCardLeave(e) {
  const card = e.currentTarget
  const glare = card.querySelector('.sw-glare')
  card.__rx?.(0)
  card.__ry?.(0)
  if (glare) glare.style.opacity = '0'
  resetCursor()
}

function openProject(slug) {
  resetCursor()
  router.push(`/works/${slug}`)
}

onMounted(() => {
  if (typeof window === 'undefined') return

  mm = gsap.matchMedia()

  mm.add(
    {
      isDesktop: '(min-width: 1024px)',
      isMobile: '(max-width: 1023px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions
      if (reduceMotion) return

      // Clip reveal for every card media frame
      const covers = sectionRef.value?.querySelectorAll('.sw-cover-wrap')
      covers?.forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(12% 0% 12% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.58,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          }
        )
      })

      if (isDesktop && trackRef.value && sectionRef.value) {
        const getScrollDistance = () => {
          const track = trackRef.value
          if (!track) return 0
          return Math.max(0, track.scrollWidth - window.innerWidth + 120)
        }

        gsap.to(trackRef.value, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            end: () => `+=${getScrollDistance()}`,
            onUpdate: (self) => {
              const idx = Math.min(
                CLIENT_PROJECTS.length,
                Math.max(1, Math.round(self.progress * (CLIENT_PROJECTS.length - 1)) + 1)
              )
              activeIndex.value = idx
              if (progressBarRef.value) {
                gsap.set(progressBarRef.value, { scaleX: self.progress })
              }
            },
          },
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
  <section
    id="selected-work"
    ref="sectionRef"
    class="relative bg-[#0B0B0C] py-20 lg:py-24 overflow-hidden border-t border-white/10"
  >
    <div class="shell mb-8 lg:mb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading number="01" label="Selected Work" title="Client Projects" />

        <div class="flex items-center gap-6">
          <div class="hidden lg:flex items-center gap-3">
            <span class="font-display text-2xl text-[#C6FF3D] tabular-nums">
              {{ String(activeIndex).padStart(2, '0') }}
            </span>
            <span class="font-mono text-xs text-[#9A9AA2]">
              / {{ String(CLIENT_PROJECTS.length).padStart(2, '0') }}
            </span>
          </div>
          <RouterLink
            to="/works"
            class="u-link font-mono text-xs uppercase tracking-[0.1em] text-[#F2F2F2] hover:text-[#C6FF3D]"
            @mouseenter="setCursor('link')"
            @mouseleave="resetCursor()"
          >
            All Works &amp; Gallery →
          </RouterLink>
        </div>
      </div>

      <!-- Horizontal Progress Bar (Desktop) -->
      <div class="hidden lg:block mt-6 h-[2px] w-full bg-white/10 overflow-hidden">
        <div
          ref="progressBarRef"
          class="h-full bg-[#C6FF3D] origin-left"
          style="transform: scaleX(0)"
        />
      </div>
    </div>

    <!-- Horizontal Track on Desktop, Vertical Stack on Mobile -->
    <div
      ref="trackRef"
      class="px-[var(--gutter)] flex flex-col lg:flex-row gap-8 lg:gap-10 lg:w-max"
    >
      <article
        v-for="(project, idx) in CLIENT_PROJECTS"
        :key="project.id"
        class="group relative w-full lg:w-[440px] xl:w-[500px] shrink-0 rounded-2xl border border-white/10 bg-[#1B1B1E] p-4 md:p-5 flex flex-col justify-between transition-colors hover:border-[#C6FF3D]/50 cursor-pointer will-change-transform"
        @pointermove="onCardTilt"
        @mouseenter="onCardEnter"
        @mouseleave="onCardLeave"
        @click="openProject(project.slug)"
      >
        <div class="sw-glare pointer-events-none absolute inset-0 rounded-2xl opacity-0 z-20" />

        <!-- Media Frame -->
        <div class="sw-cover-wrap relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#111114] mb-5">
          <ResponsiveImage
            v-if="project.cover"
            :src="project.cover"
            :alt="`${project.title} — ${project.role}`"
            :width="project.coverWidth || 1080"
            :height="project.coverHeight || 1080"
            sizes="(max-width: 1024px) 95vw, 500px"
            reveal
            parallax
            img-class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08] group-hover:skew-x-[-1deg]"
          />
          <TypographicCover
            v-else
            :title="project.title"
            :subtitle="project.subtitle"
            :categories="project.category"
            :shape="project.accentShape"
            :live-url="project.liveUrl"
            compact
            class="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />

          <span class="absolute top-3 left-3 z-10 font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#0B0B0C]/80 border border-white/15 text-[#C6FF3D]">
            {{ String(idx + 1).padStart(2, '0') }}
          </span>
        </div>

        <!-- Card Body -->
        <div class="relative z-10 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div class="flex flex-wrap gap-1.5 mb-2.5">
              <span
                v-for="cat in project.category"
                :key="cat"
                class="font-mono text-[10px] uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full border border-white/12 text-[#9A9AA2]"
              >
                {{ cat }}
              </span>
            </div>

            <h3 class="sw-card-title font-display text-2xl md:text-3xl text-[#F2F2F2] group-hover:text-[#C6FF3D] transition-colors">
              {{ project.title }}
            </h3>
            <p class="mt-2 text-sm text-[#9A9AA2] leading-relaxed">
              {{ project.workDone }}
            </p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <span
                v-for="tool in project.tools.slice(0, 3)"
                :key="tool"
                class="sw-tool-chip rounded-md bg-[#0B0B0C]/70 border border-white/10 px-2 py-0.5 font-mono text-[10px] text-[#F2F2F2]/75"
              >
                {{ tool }}
              </span>
            </div>
          </div>

          <div class="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
            <span class="text-[#F2F2F2]/75">{{ project.role }}</span>
            <a
              v-if="project.liveUrl"
              :href="project.liveUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[#C6FF3D] hover:underline"
              @click.stop
            >
              Live Site ↗
            </a>
            <span v-else class="text-[#9A9AA2]">Case Details →</span>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
