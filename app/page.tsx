"use client";

import { useEffect, useState } from "react";

const projects = [
  { key: "dsafemarket", name: "D'SafeMarket", type: "DIGITAL MARKETPLACE", description: "A trusted peer-to-peer marketplace built around escrow, secure transactions and seller accountability.", tone: "market", number: "01" },
  { key: "adunni-prestige", name: "Adunni Prestige", type: "FASHION E-COMMERCE", description: "A considered shopping experience with a refined storefront and a smoother customer journey.", tone: "adunni", number: "02" },
  { key: "fixflow", name: "FixFlow", type: "SERVICE PLATFORM", description: "A service platform designed to make finding and managing everyday help feel effortless.", tone: "fix", number: "03" },
  { key: "naijaroof", name: "NaijaRoof", type: "PROPERTY PLATFORM", description: "A property discovery and listing experience connecting people with opportunities.", tone: "roof", number: "04" },
  { key: "prestige-autos", name: "Prestige Autos", type: "AUTOMOTIVE PLATFORM", description: "A premium digital destination for discovering and trading vehicles.", tone: "auto", number: "05" },
];

const services = ["E-commerce experiences", "Marketplaces & platforms", "Business websites", "Property platforms", "Automotive platforms", "Service & booking systems", "Custom web applications", "AI-powered experiences"];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [chosenNeed, setChosenNeed] = useState("");
  const [projectImages, setProjectImages] = useState<Record<string, string>>({});

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    fetch(`${url}/rest/v1/site_images?select=project_key,image_url`, { headers: { apikey: key } })
      .then((response) => response.ok ? response.json() : [])
      .then((rows: { project_key: string; image_url: string }[]) => setProjectImages(Object.fromEntries(rows.map((row) => [row.project_key, row.image_url]))))
      .catch(() => undefined);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main>
      <nav className="nav">
        <a className="logo" href="#" aria-label="D'SafeLabs home"><i>D&apos;</i>SafeLabs</a>
        <div className="navLinks">
          <a href="#work">Our work</a><a href="#services">What we build</a><a href="#about">About</a>
        </div>
        <button className="navCta" onClick={() => { setAssistantOpen(true); closeMenu(); }}>Start a project <span>↗</span></button>
        <button className="menuToggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span/><span/></button>
      </nav>

      {menuOpen && <div className="mobileMenu">
        <a href="#work" onClick={closeMenu}>Selected work <span>01</span></a>
        <a href="#services" onClick={closeMenu}>What we build <span>02</span></a>
        <a href="#about" onClick={closeMenu}>About the studio <span>03</span></a>
        <button onClick={() => { setAssistantOpen(true); closeMenu(); }}>Start a conversation <span>↗</span></button>
      </div>}

      <section className="hero">
        <div className="heroGrid"/>
        <div className="heroCopy">
          <div className="eyebrow"><span className="statusDot"/> INDEPENDENT DIGITAL STUDIO <b/> LAGOS · EVERYWHERE</div>
          <h1>Ideas deserve<br/>better <em>execution.</em></h1>
          <p>We design and build digital products that help ambitious businesses move forward.</p>
          <div className="heroActions"><a className="primaryButton" href="#work">Explore our work <span>↗</span></a><a className="textLink" href="#about">Meet the studio <span>↓</span></a></div>
        </div>
        <div className="heroArt" aria-hidden="true">
          <div className="artHalo haloOne"/><div className="artHalo haloTwo"/>
          <div className="artDisc"><div className="discCore"><span>D&apos;</span><b>SL</b><small>DIGITAL SYSTEMS</small></div></div>
          <div className="artLine lineOne"/><div className="artLine lineTwo"/>
          <div className="artTag tagOne">DESIGN WITH INTENT</div><div className="artTag tagTwo">ENGINEERED TO WORK</div>
          <div className="artIndex">DS / 001 — 026</div>
        </div>
        <div className="heroFoot"><span>SCROLL TO EXPLORE</span><i/><span>INDEPENDENT BY DESIGN</span></div>
      </section>

      <section className="intro sectionPad" id="about">
        <div className="sectionLabel">01 / THE STUDIO</div>
        <div className="introBody"><h2>Technology should<br/>feel <em>effortless.</em></h2><div><p>D&apos;SafeLabs is a digital product and creative technology studio. We bring thoughtful design and serious engineering together to create useful, memorable experiences for the real world.</p><a className="underLink" href="#services">What we bring to the table <span>↗</span></a></div></div>
      </section>

      <section className="work sectionPad" id="work">
        <div className="sectionLabel">02 / SELECTED WORK</div>
        <header className="sectionHeader"><h2>Made with purpose.<br/><em>Built to matter.</em></h2><p>A selection of digital products shaped around real businesses, real people and real needs.</p></header>
        <div className="projectList">
          {projects.map((project) => <article className="project" key={project.name}>
            <div className="projectMeta"><span>{project.number}</span><small>{project.type}</small></div>
            <div className={`projectVisual ${project.tone}`}>
              {projectImages[project.key] ? <img className="projectPhoto" src={projectImages[project.key]} alt={`${project.name} project preview`} /> : <div className="previewFrame">
                <div className="previewTop"><span/><span/><span/><i>{project.name.toLowerCase().replaceAll(" ", "")}.com</i></div>
                <div className="previewBody"><div className="previewBrand">{project.name}</div><div className="previewHeadline">{project.tone === "market" ? "Trade with confidence." : project.tone === "adunni" ? "A little more you." : project.tone === "fix" ? "Life, flowing better." : project.tone === "roof" ? "Find your place." : "Driven by distinction."}</div><div className="previewSub">{project.type}</div><div className="previewBlocks"><span/><span/><span/></div></div>
              </div>}
              <div className="visualCaption">PROJECT STUDY <b>—</b> {project.number}</div>
            </div>
            <div className="projectInfo"><h3>{project.name}</h3><p>{project.description}</p><span className="projectArrow">↗</span></div>
          </article>)}
        </div>
      </section>

      <section className="services sectionPad" id="services">
        <div className="sectionLabel">03 / CAPABILITIES</div>
        <header className="sectionHeader"><h2>One studio.<br/><em>Room to build.</em></h2><p>From a sharp first idea to a complete digital platform, we make technology work for the business behind it.</p></header>
        <div className="serviceList">{services.map((service, i) => <div className="serviceRow" key={service}><small>0{i + 1}</small><b>{service}</b><span>↗</span></div>)}</div>
      </section>

      <section className="closing">
        <div className="sectionLabel">04 / NEXT, LET&apos;S BUILD</div>
        <h2>Good ideas need<br/><em>good builders.</em></h2>
        <p>Tell us what you have in mind. We&apos;ll help you find the right digital direction.</p>
        <button className="primaryButton" onClick={() => setAssistantOpen(true)}>Talk to D&apos;SafeLabs <span>↗</span></button>
      </section>

      <footer>
        <a className="logo" href="#"><i>D&apos;</i>SafeLabs</a>
        <p>Thoughtful design.<br/>Technology with purpose.</p>
        <a className="footerTop" href="#">BACK TO TOP ↑</a>
        <a className="footerAdmin" href="/admin">ADMIN</a>
        <small>© 2026 D&apos;SafeLabs. ALL RIGHTS RESERVED.</small>
      </footer>

      {assistantOpen && <div className="assistantShade" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setAssistantOpen(false); }}>
        <section className="assistantPanel" role="dialog" aria-modal="true" aria-labelledby="assistantTitle">
          <div className="assistantHead"><div><span className="assistantDot"/> D&apos;SAFELABS STUDIO ASSISTANT</div><button aria-label="Close assistant" onClick={() => setAssistantOpen(false)}>×</button></div>
          <div className="assistantContent"><small>LET&apos;S START WITH THE IDEA</small><h2 id="assistantTitle">What are you looking<br/>to <em>build?</em></h2><p>Choose the closest fit. We&apos;ll use it to shape the right direction for your project.</p>
            <div className="needChoices">{["A business website", "An online store", "A marketplace or platform", "An AI-powered product", "Something custom"].map((need) => <button className={chosenNeed === need ? "selected" : ""} key={need} onClick={() => setChosenNeed(need)}>{need}<span>{chosenNeed === need ? "✓" : "↗"}</span></button>)}</div>
            {chosenNeed && <div className="selectionNote">Selected: <b>{chosenNeed}</b><p>The studio assistant is being connected. This conversation will be powered by Gemini once the connection is configured.</p></div>}
          </div>
          <div className="assistantFoot">AI CONVERSATION CONNECTION IN PROGRESS</div>
        </section>
      </div>}
    </main>
  );
}
