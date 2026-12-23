import { ref } from 'vue'

const cursorMode = ref('default') // 'default' | 'link' | 'view' | 'drag' | 'text'
const cursorLabel = ref('')

export function useCursor() {
  function setCursor(mode = 'default', label = '') {
    cursorMode.value = mode
    cursorLabel.value = label
  }

  function resetCursor() {
    cursorMode.value = 'default'
    cursorLabel.value = ''
  }

  return {
    cursorMode,
    cursorLabel,
    setCursor,
    resetCursor,
  }
}
