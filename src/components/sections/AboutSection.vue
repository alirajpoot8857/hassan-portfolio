<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap, SplitText, Draggable } from '@/plugins/gsap'
import { PROFILE, ABOUT_STEPS } from '@/data/profile'
import { MOTION } from '@/motion.config'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'

const sectionRef = ref(null)
const portraitColRef = ref(null)
const sliceRefs = ref([])
const summaryRef = ref(null)
const stepCardsRef = ref([])
const stickerWrapRef = ref(null)
const odometerYearsRef = ref(null)
const odometerCountriesRef = ref(null)
const activeStep = ref(0)

let mm = null
let splitSummary = null
let stickerDrags = []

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

      // Background dark -> light shift as About enters
      gsap.fromTo(
        sectionRef.value,
        { backgroundColor: '#0B0B0C', color: '#F2F2F2' },
        {
          backgroundColor: '#F2F0EA',
          color: '#111113',
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.value,
            start: 'top 75%',
            end: 'top 25%',
            scrub: true,
          },
        }
      )

      // Horizontal slice reveal for portrait
      if (sliceRefs.value.length) {
        gsap.fromTo(
          sliceRefs.value,
          { scaleX: 1, transformOrigin: 'right' },
          {
            scaleX: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power4.inOut',
            scrollTrigger: {
              trigger: portraitColRef.value,
              start: 'top 78%',
              once: true,
            },
          }
        )
      }

      // Word-by-word body text opacity reveal scrubbed to scroll
      if (summaryRef.value) {
        splitSummary = SplitText.create(summaryRef.value, { type: 'words' })
        gsap.from(splitSummary.words, {
          opacity: 0.18,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: summaryRef.value,
            start: 'top 80%',
            end: 'bottom 55%',
            scrub: true,
          },
        })
      }

      // Step cards highlight & line-mask transitions
      stepCardsRef.value.forEach((el, idx) => {
        if (!el) return
        gsap.from(el, {
          y: 28,
          autoAlpha: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            onEnter: () => {
              activeStep.value = idx
            },
            onEnterBack: () => {
              activeStep.value = idx
            },
          },
        })
      })

      // Odometer rolling digits for verified stats (6+ years, 3 countries)
      if (odometerYearsRef.value) {
        gsap.fromTo(
          odometerYearsRef.value,
          { yPercent: 0 },
          {
            yPercent: -85.714, // 6 out of 7 rows (0..6)
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: odometerYearsRef.value,
              start: 'top 88%',
              once: true,
            },
          }
        )
      }
      if (odometerCountriesRef.value) {
        gsap.fromTo(
          odometerCountriesRef.value,
          { yPercent: 0 },
          {
            yPercent: -75, // 3 out of 4 rows (0..3)
            duration: 1.2,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: odometerCountriesRef.value,
              start: 'top 88%',
              once: true,
            },
          }
        )
      }

      // Draggable keyword stickers on desktop
      if (desktop && stickerWrapRef.value && !window.matchMedia('(pointer: coarse)').matches) {
        const stickers = stickerWrapRef.value.querySelectorAll('.about-sticker')
        gsap.from(stickers, {
          y: 24,
          scale: 0.85,
          rotate: (i) => (i % 2 === 0 ? -8 : 8),
          autoAlpha: 0,
          duration: 0.65,
          stagger: 0.06,
          ease: MOTION.eases.pop,
          scrollTrigger: {
            trigger: stickerWrapRef.value,
            start: 'top 85%',
            once: true,
          },
        })
        stickerDrags = Draggable.create(stickers, {
          type: 'x,y',
          bounds: stickerWrapRef.value,
          inertia: true,
          edgeResistance: 0.7,
        })
      }
    }
  )
})

onBeforeUnmount(() => {
  stickerDrags.forEach((d) => d.kill())
  stickerDrags = []
  splitSummary?.revert()
  mm?.revert()
})
</script>

<template>
  <section
    id="about"
    ref="sectionRef"
    class="relative py-20 md:py-32 transition-colors border-t border-white/10"
  >
    <div class="shell">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <SectionHeading number="03" label="About Hassan" title="Strategy Meets Visual Craft" light />

        <div class="flex flex-wrap items-center gap-5 self-start md:self-end">
          <a
            :href="PROFILE.cvUrl"
            download
            class="inline-flex items-center gap-2 rounded-full bg-[#111113] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#C6FF3D] hover:opacity-90 transition-opacity"
          >
            Download CV ↓
          </a>
          <RouterLink
            to="/about"
            class="u-link font-mono text-xs uppercase tracking-[0.1em]"
          >
            Full Bio, Education &amp; CV →
          </RouterLink>
        </div>
      </div>

      <!-- Pinned Portrait + 4 Text Steps -->
      <div class="editorial-grid items-start">
        <!-- Sticky Left Portrait Column -->
        <div ref="portraitColRef" class="col-span-12 lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div class="hassan-portrait-frame relative rounded-2xl overflow-hidden border border-black/15 aspect-square shadow-xl bg-[#111113]">
            <ResponsiveImage
              :src="PROFILE.portraitUrl"
              alt="Hassan Raza portrait"
              :width="1080"
              :height="1080"
              sizes="(max-width: 1024px) 92vw, 440px"
              img-class="hassan-portrait-img"
            />
            <div class="hassan-portrait-fade" aria-hidden="true" />

            <!-- Horizontal Reveal Slices -->
            <div class="pointer-events-none absolute inset-0 grid grid-rows-5" aria-hidden="true">
              <div
                v-for="n in 5"
                :key="n"
                ref="sliceRefs"
                class="bg-[#0B0B0C] w-full h-full"
                style="transform: scaleX(0)"
              />
            </div>

            <div class="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[#F2F2F2]">
              <span class="font-mono text-[11px] uppercase tracking-[0.08em] bg-black/70 px-3 py-1 rounded-full">
                {{ PROFILE.city }}
              </span>
              <span class="font-mono text-[11px] bg-[#C6FF3D] text-[#0B0B0C] font-semibold px-3 py-1 rounded-full">
                {{ PROFILE.languages.join(' / ') }}
              </span>
            </div>
          </div>

          <!-- Draggable Keyword Stickers (never use #C6FF3D as text on light background) -->
          <div ref="stickerWrapRef" class="relative flex flex-wrap gap-2.5 p-2 min-h-[84px]">
            <span
              v-for="(kw, idx) in PROFILE.heroKeywords"
              :key="kw"
              class="about-sticker cursor-grab active:cursor-grabbing select-none inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3.5 py-1.5 font-mono text-xs font-medium shadow-sm"
              :class="idx % 2 === 0 ? 'bg-[#111113] text-[#F2F2F2]' : 'bg-[#C6FF3D] text-[#0B0B0C]'"
            >
              {{ kw }}
            </span>
          </div>
        </div>

        <!-- Right Story & 4 Scroll Steps -->
        <div class="col-span-12 lg:col-span-7 space-y-10 mt-8 lg:mt-0">
          <!-- Word-by-word scrubbed summary -->
          <p
            ref="summaryRef"
            class="text-[clamp(1.2rem,2.1vw,1.85rem)] leading-[1.42] font-medium"
          >
            {{ PROFILE.aboutSummary }}
          </p>

          <!-- Verified Stats Row (ONLY 6+ years & 3 countries) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 py-6 border-y border-current/15">
            <div class="rounded-2xl bg-[#111113] text-[#F2F2F2] p-6">
              <div class="flex items-baseline gap-1 font-display text-5xl md:text-6xl text-[#C6FF3D]">
                <div class="h-[1em] overflow-hidden leading-none">
                  <div ref="odometerYearsRef" class="flex flex-col leading-none">
                    <span v-for="d in [0, 1, 2, 3, 4, 5, 6]" :key="d" class="h-[1em] flex items-center">
                      {{ d }}
                    </span>
                  </div>
                </div>
                <span>+</span>
              </div>
              <p class="mt-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F2F2F2]">
                Years Experience
              </p>
              <p class="mt-1 text-xs text-[#9A9AA2]">
                {{ PROFILE.verifiedStats[0].detail }}
              </p>
            </div>

            <div class="rounded-2xl bg-[#111113] text-[#F2F2F2] p-6">
              <div class="flex items-baseline gap-1 font-display text-5xl md:text-6xl text-[#C6FF3D]">
                <div class="h-[1em] overflow-hidden leading-none">
                  <div ref="odometerCountriesRef" class="flex flex-col leading-none">
                    <span v-for="d in [0, 1, 2, 3]" :key="d" class="h-[1em] flex items-center">
                      {{ d }}
                    </span>
                  </div>
                </div>
              </div>
              <p class="mt-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F2F2F2]">
                Countries Collaborated
              </p>
              <p class="mt-1 text-xs text-[#9A9AA2]">
                {{ PROFILE.verifiedStats[1].detail }}
              </p>
            </div>
          </div>

          <!-- 4 Editorial Narrative Steps + Live Step Indicator -->
          <div class="space-y-5">
            <div class="flex flex-wrap items-center gap-2">
              <span
                v-for="(step, idx) in ABOUT_STEPS"
                :key="`pill-${step.id}`"
                class="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] border transition-colors"
                :class="
                  activeStep === idx
                    ? 'bg-[#C6FF3D] text-[#0B0B0C] border-black/20 font-semibold'
                    : 'bg-black/5 text-black/60 border-black/10'
                "
              >
                0{{ idx + 1 }} · {{ step.label }}
              </span>
            </div>

            <article
              v-for="(step, idx) in ABOUT_STEPS"
              :key="step.id"
              ref="stepCardsRef"
              class="rounded-2xl border p-6 md:p-7 transition-all duration-300"
              :class="
                activeStep === idx
                  ? 'border-black/25 bg-white/75 shadow-sm'
                  : 'border-black/10 bg-white/40'
              "
            >
              <div class="flex items-center gap-3 mb-2">
                <span class="inline-block rounded-full bg-[#111113] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#C6FF3D]">
                  0{{ idx + 1 }}
                </span>
                <span class="font-mono text-xs uppercase tracking-[0.1em] opacity-75">
                  {{ step.label }}
                </span>
              </div>
              <h3 class="font-display text-xl md:text-2xl leading-snug">
                {{ step.heading }}
              </h3>
              <p class="mt-2 text-sm md:text-base opacity-80 leading-relaxed">
                {{ step.body }}
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
