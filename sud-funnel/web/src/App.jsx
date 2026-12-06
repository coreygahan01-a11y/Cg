import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Tracks from './components/Tracks.jsx'
import Digest from './components/Digest.jsx'
import Services from './components/Services.jsx'
import Toolkit from './components/Toolkit.jsx'
import Authority from './components/Authority.jsx'
import Topics from './components/Topics.jsx'
import FAQ from './components/FAQ.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Tracks />
        <Digest />
        <Services />
        <Toolkit />
        <Authority />
        <Topics />
        <FAQ />
        <section className="cta-band">
          <div className="wrap cta-inner">
            <div>
              <h2>Start with Monday’s issue.</h2>
              <p>Free, plain-English, and the fastest way to judge whether this is for you.</p>
            </div>
            <a className="btn btn-primary" href="#digest">
              Join the digest
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
