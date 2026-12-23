<script setup>
import { useToast } from '@/composables/useToast'

const { toastMessage, toastVisible } = useToast()
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="translate-y-4 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-3 opacity-0"
  >
    <div
      v-if="toastVisible"
      role="status"
      aria-live="polite"
      class="fixed bottom-6 right-6 z-[140] flex items-center gap-2.5 rounded-full bg-[#C6FF3D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0C] shadow-2xl"
    >
      <span class="w-2 h-2 rounded-full bg-[#0B0B0C]" />
      {{ toastMessage }}
    </div>
  </Transition>
</template>
