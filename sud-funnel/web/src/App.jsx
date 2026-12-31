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
import { useLeadCapture } from './lib/leadCapture.js'

export default function App() {
  const capture = useLeadCapture()

  return (
    <>
      <Nav />
      <main>
        {!capture.loading && !capture.enabled && (
          <div role="status" className="capture-banner">
            {capture.message}
          </div>
        )}
        <Hero />
        <Tracks />
        <Digest capture={capture} />
        <Services capture={capture} />
        <Toolkit capture={capture} />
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
