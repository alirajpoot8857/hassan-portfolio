import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router'
import { vMagnetic } from './directives/magnetic'
import { vScramble } from './directives/scramble'
import 'lenis/dist/lenis.css'
import './styles/main.css'

export const createApp = ViteSSG(
  App,
  {
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) return { el: to.hash, behavior: 'smooth' }
      return { top: 0 }
    },
  },
  ({ app }) => {
    app.directive('magnetic', vMagnetic)
    app.directive('scramble', vScramble)
  }
)
