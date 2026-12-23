import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { SplitText } from 'gsap/SplitText'
import { Draggable } from 'gsap/Draggable'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { Observer } from 'gsap/Observer'
import { InertiaPlugin } from 'gsap/InertiaPlugin'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(
    ScrollTrigger,
    Flip,
    SplitText,
    Draggable,
    ScrambleTextPlugin,
    DrawSVGPlugin,
    MorphSVGPlugin,
    Observer,
    InertiaPlugin
  )
}

export {
  gsap,
  ScrollTrigger,
  Flip,
  SplitText,
  Draggable,
  ScrambleTextPlugin,
  DrawSVGPlugin,
  MorphSVGPlugin,
  Observer,
  InertiaPlugin,
}
