import { useEffect, useRef, useState } from "react";
import Loader from "./components/Loader";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import About from "./components/About";
import Skills from "./components/Skills";
import Certificates from "./components/Certificates";
import Contact from "./components/contact/Contact";
import GithubActivity from "./components/GithubActivity";
import { ScrollTrigger } from "./lib";

// The star field and chrome rings only run while you're near them, which removes most of the lag
function WhenNear({ children }) {
  const ref = useRef(),
    [near, setNear] = useState(false);
  useEffect(() => {
   const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '60% 0px' })
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref}>
      {near ? children : <section id="contact" className="contact-wait" />}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);
  return (
    <>
      <Loader />
      <Nav />
      <Hero />
      <main className="w">
        <About />
        <Projects />
        <Skills />
        <GithubActivity/>
        <Certificates />
      </main>
      <WhenNear>
        <Contact />
      </WhenNear>
    </>
  );
}
