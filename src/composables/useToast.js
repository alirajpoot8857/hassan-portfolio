import { ref } from 'vue'

const toastMessage = ref('')
const toastVisible = ref(false)
let timer = null

export function useToast() {
  function showToast(message, duration = 2200) {
    toastMessage.value = message
    toastVisible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      toastVisible.value = false
    }, duration)
  }

  return {
    toastMessage,
    toastVisible,
    showToast,
  }
}
