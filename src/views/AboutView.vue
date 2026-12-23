<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useHead } from '@unhead/vue'
import { gsap, SplitText } from '@/plugins/gsap'

useHead({
  title: 'About Hassan Raza | Experience, Skills & CV',
  meta: [
    {
      name: 'description',
      content: '6+ years of graphic design, Meta Ads, website UI/UX, and remote collaboration experience across Australia, the USA, and Pakistan.',
    },
  ],
})
import { PROFILE, SKILL_GROUPS, EDUCATION, CERTIFICATIONS } from '@/data/profile'
import { MOTION } from '@/motion.config'
import ResponsiveImage from '@/components/ui/ResponsiveImage.vue'
import SectionHeading from '@/components/ui/SectionHeading.vue'
import ExperienceSection from '@/components/sections/ExperienceSection.vue'

const storyRef = ref(null)
const skillsWrapRef = ref(null)
const eduWrapRef = ref(null)
let split = null
let ctx = null

onMounted(() => {
  if (typeof window === 'undefined') return
  if (window.matchMedia(MOTION.breakpoints.reducedMotion).matches) return

  ctx = gsap.context(() => {
    if (storyRef.value) {
      split = SplitText.create(storyRef.value, { type: 'lines', mask: 'lines' })
      gsap.from(split.lines, {
        yPercent: 105,
        autoAlpha: 0,
        duration: 0.72,
        stagger: 0.05,
        ease: 'power3.out',
      })
    }

    if (skillsWrapRef.value) {
      gsap.from(skillsWrapRef.value.children, {
        y: 26,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: skillsWrapRef.value,
          start: 'top 86%',
          once: true,
        },
      })
    }

    if (eduWrapRef.value) {
      gsap.from(eduWrapRef.value.children, {
        y: 26,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: eduWrapRef.value,
          start: 'top 86%',
          once: true,
        },
      })
    }
  })
})

onBeforeUnmount(() => {
  split?.revert()
  ctx?.revert()
})
</script>

<template>
  <main id="main-content" class="pt-28 md:pt-36 bg-[#0B0B0C] min-h-screen">
    <!-- Bio Header -->
    <section class="shell pb-16 border-b border-white/10">
      <div class="editorial-grid items-center">
        <div class="col-span-12 lg:col-span-7 space-y-6">
          <span
            v-scramble="{ text: '(About) Hassan Raza', mode: 'reveal' }"
            class="font-mono-label text-[#C6FF3D] block"
          >
            (About) Hassan Raza
          </span>
          <h1 class="font-display text-[clamp(2.4rem,5.5vw,5rem)] leading-[0.96] text-[#F2F2F2]">
            {{ PROFILE.title }}
          </h1>
          <p ref="storyRef" class="text-base md:text-lg text-[#9A9AA2] leading-relaxed max-w-2xl">
            {{ PROFILE.aboutSummary }}
          </p>

          <div class="flex flex-wrap items-center gap-4 pt-2">
            <a v-magnetic :href="PROFILE.cvUrl" download class="btn-accent">
              <span data-magnetic-text>Download CV (PDF) ↓</span>
            </a>
            <a
              v-magnetic
              :href="PROFILE.whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              <span data-magnetic-text>WhatsApp Hassan ↗</span>
            </a>
          </div>

          <!-- Verified Stats -->
          <div class="grid grid-cols-2 gap-4 pt-4 max-w-md">
            <div
              v-for="stat in PROFILE.verifiedStats"
              :key="stat.id"
              class="rounded-xl border border-white/10 bg-[#1B1B1E] p-4"
            >
              <p class="font-display text-3xl text-[#C6FF3D]">{{ stat.value }}{{ stat.suffix }}</p>
              <p class="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F2F2F2]">{{ stat.label }}</p>
            </div>
          </div>
        </div>

        <div class="col-span-12 lg:col-span-5 mt-8 lg:mt-0">
          <div class="hassan-portrait-frame rounded-2xl border border-white/10 aspect-square max-w-[420px] mx-auto">
            <ResponsiveImage
              :src="PROFILE.portraitUrl"
              alt="Hassan Raza"
              :width="1080"
              :height="1080"
              sizes="(max-width: 1024px) 90vw, 420px"
              loading="eager"
              img-class="hassan-portrait-img"
            />
            <div class="hassan-portrait-fade" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>

    <!-- Experience Timeline -->
    <ExperienceSection />

    <!-- Grouped Skills (NO percentage bars) -->
    <section class="shell py-20 border-t border-white/10">
      <div class="mb-12">
        <SectionHeading number="02" label="Capabilities" title="Skills by Discipline" />
      </div>

      <div ref="skillsWrapRef" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="group in SKILL_GROUPS"
          :key="group.id"
          class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-6 space-y-4 hover:border-[#C6FF3D]/45 transition-colors"
        >
          <h3 class="font-display text-xl text-[#C6FF3D]">{{ group.label }}</h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="item in group.items"
              :key="item"
              class="rounded-full border border-white/12 bg-[#0B0B0C] px-3 py-1.5 font-mono text-xs text-[#F2F2F2]/90"
            >
              {{ item }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Education & Certifications -->
    <section class="shell py-20 border-t border-white/10">
      <div ref="eduWrapRef" class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-7 space-y-6">
          <span class="font-mono-label text-[#C6FF3D] block">Education</span>
          <div v-for="edu in EDUCATION" :key="edu.id" class="border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
            <h3 class="font-display text-xl text-[#F2F2F2]">{{ edu.degree }}</h3>
            <p class="text-sm text-[#9A9AA2] mt-1">{{ edu.institution }}</p>
            <p class="font-mono text-xs text-[#C6FF3D] mt-1">{{ edu.period }}</p>
          </div>
        </div>

        <div class="rounded-2xl border border-white/10 bg-[#1B1B1E] p-7 space-y-6">
          <span class="font-mono-label text-[#C6FF3D] block">Certifications &amp; Languages</span>
          <div v-for="cert in CERTIFICATIONS" :key="cert.id" class="border-b border-white/10 pb-4">
            <h3 class="font-display text-xl text-[#F2F2F2]">{{ cert.title }}</h3>
            <p class="text-sm text-[#9A9AA2] mt-1">{{ cert.issuer }}</p>
          </div>
          <div>
            <p class="font-mono text-xs uppercase tracking-[0.08em] text-[#9A9AA2]">Languages</p>
            <p class="mt-1 font-display text-lg text-[#F2F2F2]">{{ PROFILE.languages.join(', ') }}</p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
