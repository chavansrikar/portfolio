import { About } from './components/About'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Recognition } from './components/Recognition'
import { Services } from './components/Services'
import { Work } from './components/Work'

export default function App() {
  return (
    <div id="top" className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <Work />
        <About />
        <Recognition />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
