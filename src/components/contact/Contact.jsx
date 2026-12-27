import GlitterWarp from './GlitterWarp'
import ChromeOrbit from './ChromeOrbit'
import ContactLeft from './ContactLeft'
import { lite } from '../../lib'

// Your section, unchanged apart from the id and rounded top
export default function Contact() {
  return (
    <section id="contact" className="relative isolate min-h-screen bg-[#080808] overflow-hidden rounded-t-[40px] text-white mt-32">
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 35%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 35%)' }}>
        <GlitterWarp color="#ffffff" count={lite ? 500 : 1600} speed={2} size={0.07} turbulence={0.5} brightness={2} />
      </div>
      <div className="relative z-10 h-screen">
        <ChromeOrbit className="h-full w-full" offsetX={1.2} offsetY={-0} speed={1} scale={1.09} />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 flex w-full items-end px-6 pb-20 lg:w-1/2 lg:items-center lg:pb-0 lg:pl-[8vw]">
        <ContactLeft />
      </div>
    </section>    
  )
}
