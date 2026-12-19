const links = [
  { href: '#digest', label: 'Digest' },
  { href: '#services', label: 'Services' },
  { href: '#toolkit', label: 'Toolkit' },
  { href: '#about', label: 'About' },
]

export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span className="brand-name">
            corey<span>EG589</span>
          </span>
        </a>
        <nav className="nav-links" aria-label="Sections">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn btn-primary btn-sm" href="#digest">
          View the digest
        </a>
      </div>
    </header>
  )
}
