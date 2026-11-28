import Hero from "../sections/home/hero";
import HeroMobile from "../sections/home/hero-mobile";
import Projects from "../sections/home/projects";
import About from "../sections/home/about";
import Services from "../sections/home/services";
import PhotoRing from "../sections/home/photo-ring";
import Gallery from "../sections/home/gallery";
import Testimonials from "../sections/home/testimonials";
import { PHONE, useMedia } from "../hooks/use-media";

export default function Home() {
  // Phones and upright tablets get a hero made for a tall screen.
  const phone = useMedia(PHONE);
  return (
    <div className="hl-page">
      {phone ? <HeroMobile /> : <Hero />}
      <Projects />
      <About />
      <Services />
      <PhotoRing />
      <Gallery />
      <Testimonials />
    </div>
  );
}
