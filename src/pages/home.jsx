import React from 'react'
import HeroTwo from '../components/home-ui/hero-two'
import Projects from '../components/home-layout/projects'
import About from '../components/home-layout/about'
import Services from '../components/home-layout/services'
import PhotoRing from '../components/home-layout/photo-ring'
import Gallery from '../components/home-layout/gallery'
import Testimonials from '../components/home-layout/testimonials'

export default function Home() {
  return (
    <div className="hl-page">
      <HeroTwo />
      <Projects />
      <About />
      <Services />
      <PhotoRing />
      <Gallery />
      <Testimonials />
    </div>
  )
}
