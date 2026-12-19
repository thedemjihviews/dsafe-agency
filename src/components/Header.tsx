import { useEffect, useState } from 'react';

export default function Header() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const update = () => setCompact(window.innerWidth <= 560);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return (
    <header className={`site-header${compact ? ' is-compact' : ''}`}>
      <a className="wordmark" href="#top" aria-label="D’SafeLabs home">
        D’Safe<span>Labs</span><i>.</i>
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="#studio">Studio</a>
        <a href="#work">Our work</a>
        <a href="#services">Capabilities</a>
        <a href="#contact">Contact</a>
      </nav>
      <a className="header-cta" href="/conversation">Start a project</a>
    </header>
  );
}
