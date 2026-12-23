import Intro from '@/components/home/Intro'
import Nav from '@/components/home/Nav'
import Story from '@/components/home/Story'
import Work from '@/components/home/Work'
import Testimonials from '@/components/home/Testimonials'
import ClientLogos from '@/components/home/ClientLogos'
import Found from '@/components/home/Found'
import { Stats, Training, Preview, Faq, Contact, Footer } from '@/components/home/Sections'
import Trail from '@/components/home/Trail'
import Modals from '@/components/modals/Modals'

export default function Home() {
  return (
    <>
      <Intro />
      <Nav />
      <main>
        <Story />
        <Stats />
        <Work />
        <Testimonials />
        <ClientLogos />
        <Found />
        <Training />
        <Preview />
        <Faq />
        <Contact />
      </main>
      <Trail />
      <Footer />
      <Modals />
    </>
  )
}
