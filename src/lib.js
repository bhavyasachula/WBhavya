import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
// the address bar sliding in and out on phones must not recalculate every trigger
ScrollTrigger.config({ ignoreMobileResize: true })
// phones and tablets get the light version of every effect
export const lite = matchMedia('(max-width: 760px), (pointer: coarse)').matches
export { gsap, ScrollTrigger }
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches
