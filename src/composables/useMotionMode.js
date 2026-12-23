import { ref, onMounted, onBeforeUnmount } from 'vue'

export function useMotionMode() {
  const isReducedMotion = ref(false)
  const isTouchDevice = ref(false)
  const isDesktop = ref(true)

  let rmQuery = null
  let ptrQuery = null
  let widthQuery = null

  function update() {
    if (typeof window === 'undefined') return
    isReducedMotion.value = rmQuery ? rmQuery.matches : false
    isTouchDevice.value = ptrQuery ? ptrQuery.matches : false
    isDesktop.value = widthQuery ? widthQuery.matches : true
  }

  onMounted(() => {
    rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    ptrQuery = window.matchMedia('(pointer: coarse)')
    widthQuery = window.matchMedia('(min-width: 1024px)')
    update()
    rmQuery.addEventListener('change', update)
    ptrQuery.addEventListener('change', update)
    widthQuery.addEventListener('change', update)
  })

  onBeforeUnmount(() => {
    rmQuery?.removeEventListener('change', update)
    ptrQuery?.removeEventListener('change', update)
    widthQuery?.removeEventListener('change', update)
  })

  return {
    isReducedMotion,
    isTouchDevice,
    isDesktop,
  }
}
