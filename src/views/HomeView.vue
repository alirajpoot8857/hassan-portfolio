<script setup>
import { onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useHead } from '@unhead/vue'
import { ScrollTrigger } from '@/plugins/gsap'
import { useLenis } from '@/composables/useLenis'
import HeroSection from '@/components/sections/HeroSection.vue'
import MarqueeSection from '@/components/sections/MarqueeSection.vue'
import SelectedWorkSection from '@/components/sections/SelectedWorkSection.vue'
import ShowreelSection from '@/components/sections/ShowreelSection.vue'
import DesignGallerySection from '@/components/sections/DesignGallerySection.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import ServicesSection from '@/components/sections/ServicesSection.vue'
import ExperienceSection from '@/components/sections/ExperienceSection.vue'
import ProcessSection from '@/components/sections/ProcessSection.vue'
import ToolsSection from '@/components/sections/ToolsSection.vue'
import FloatingSectionNav from '@/components/layout/FloatingSectionNav.vue'

useHead({
  title: 'Hassan Raza | Graphic Designer & Meta Ads Specialist in Lahore',
  meta: [
    {
      name: 'description',
      content: 'Creative & Digital Marketing Executive with 6+ years of experience in graphic design, social media, ad creatives, Meta Ads, and website UI/UX.',
    },
  ],
})

defineProps({
  revealReady: { type: Boolean, default: true },
})

const { resizeLenis } = useLenis()
let refreshTimer = null

onMounted(async () => {
  await nextTick()
  refreshTimer = setTimeout(() => {
    resizeLenis()
    ScrollTrigger.refresh(true)
  }, 100)
})

onBeforeUnmount(() => {
  clearTimeout(refreshTimer)
})
</script>

<template>
  <main id="main-content">
    <HeroSection :reveal-ready="revealReady" />
    <MarqueeSection />
    <SelectedWorkSection />
    <ShowreelSection />
    <DesignGallerySection />
    <AboutSection />
    <ServicesSection />
    <ExperienceSection />
    <ProcessSection />
    <ToolsSection />
    <FloatingSectionNav />
  </main>
</template>
