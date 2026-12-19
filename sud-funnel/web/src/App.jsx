import Phase2Test from './components/Phase2Test.jsx'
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
        <div role="status" style={{ padding: "12px 16px", background: "#e1f4fc", color: "#122e43", textAlign: "center", fontWeight: 600 }}>SUD Desk preview. Public submissions and real payments are disabled.</div>
        <Hero />
        <Tracks />
        <Digest />
        <Services />
        <Toolkit />
        <Authority />
        <Topics />
        <FAQ />
        <Phase2Test />
        <section className="cta-band">
          <div className="wrap cta-inner">
            <div>
              <h2>Explore the digest.</h2>
              <p>Review the proposed digest plans without signing up.</p>
            </div>
            <a className="btn btn-primary" href="#digest">
              See digest plans
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
