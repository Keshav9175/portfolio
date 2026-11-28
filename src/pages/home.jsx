import React from 'react'
import Hero from '../sections/home/hero'
import Projects from '../sections/home/projects'
import About from '../sections/home/about'
import Services from '../sections/home/services'
import PhotoRing from '../sections/home/photo-ring'
import Gallery from '../sections/home/gallery'
import Testimonials from '../sections/home/testimonials'

export default function Home() {
  return (
    <div className="hl-page">
      <Hero />
      <Projects />
      <About />
      <Services />
      <PhotoRing />
      <Gallery />
      <Testimonials />
    </div>
  )
}
