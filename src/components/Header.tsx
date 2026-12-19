export default function Header() {
  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="D’SafeLabs home">
        D’Safe<span>Labs</span><i>.</i>
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="#studio">Studio</a>
        <a href="#work">Our work</a>
        <a href="/templates">Templates</a>
        <a href="/catalog">Catalog</a>
        <a href="#services">Capabilities</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="header-cta" href="/conversation">Start a project</a>
    </header>
  );
}
