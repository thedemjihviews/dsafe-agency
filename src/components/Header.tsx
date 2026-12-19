import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Header() {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape') closeMenu();
    }}>
      <a className="wordmark" href="#top" onClick={closeMenu} aria-label="D’SafeLabs home">
        D’Safe<span>Labs</span><i>.</i>
      </a>

      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="#studio">Studio</a>
        <a href="#work">Our work</a>
        <a href="#services">Capabilities</a>
        <a href="#contact">Contact</a>
      </nav>

      <a className="header-cta" href="#contact">Start a project</a>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        aria-controls="mobile-navigation"
      >
        {open ? <X size={22} strokeWidth={1.7} /> : <Menu size={22} strokeWidth={1.7} />}
      </button>

      <nav
        className={`mobile-menu${open ? ' is-open' : ''}`}
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!open}
      >
        <a onClick={closeMenu} href="#studio" tabIndex={open ? 0 : -1}>Studio</a>
        <a onClick={closeMenu} href="#work" tabIndex={open ? 0 : -1}>Our work</a>
        <a onClick={closeMenu} href="#services" tabIndex={open ? 0 : -1}>Capabilities</a>
        <a onClick={closeMenu} href="#contact" tabIndex={open ? 0 : -1}>Contact</a>
        <a className="mobile-cta" onClick={closeMenu} href="#contact" tabIndex={open ? 0 : -1}>Start a project</a>
      </nav>
    </header>
  );
}
