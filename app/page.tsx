"use client";

import { useEffect, useRef, useState } from "react";

type Project = { id: string; slug: string; name: string; category: string; description: string; image_url: string | null; website_url: string | null; sort_order: number };

const services = ["Digital commerce", "Marketplaces and platforms", "Brand-led business websites", "Property and automotive platforms", "Custom web applications", "AI-powered experiences"];

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedNeed, setSelectedNeed] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    const controller = new AbortController();
    fetch(`${url}/rest/v1/portfolio_projects?select=id,slug,name,category,description,image_url,website_url,sort_order&is_published=eq.true&order=sort_order.asc`, { headers: { apikey: key }, signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Portfolio request failed")))
      .then((rows: Project[]) => setProjects(Array.isArray(rows) ? rows : []))
      .catch((error) => { if (error.name !== "AbortError") setProjects([]); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const elements = root.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [projects]);

  const copyBrief = async () => {
    const brief = `I'm interested in building: ${selectedNeed}. I'd like to discuss the right direction with D'SafeLabs.`;
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main ref={rootRef}>
      <nav className="nav">
        <a className="logo" href="#" aria-label="D'SafeLabs home"><i>D&apos;</i>SafeLabs</a>
        <div className="navLinks"><a href="#work">Work</a><a href="#services">Capabilities</a><a href="#about">Studio</a></div>
        <button className="navCta" onClick={() => setAssistantOpen(true)}>Start a project</button>
        <button className="menuToggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span/><span/></button>
      </nav>

      {menuOpen && <div className="mobileMenu">
        <a href="#work" onClick={() => setMenuOpen(false)}>Selected work</a>
        <a href="#services" onClick={() => setMenuOpen(false)}>Capabilities</a>
        <a href="#about" onClick={() => setMenuOpen(false)}>The studio</a>
        <button onClick={() => { setAssistantOpen(true); setMenuOpen(false); }}>Start a project</button>
      </div>}

      <section className="hero">
        <div className="heroTexture"/>
        <div className="heroCopy" data-reveal>
          <div className="eyebrow"><span className="statusDot"/> INDEPENDENT DIGITAL STUDIO <i/> LAGOS, NIGERIA</div>
          <h1>We make<br/>digital <em>matter.</em></h1>
          <p>Thoughtful design and serious engineering for businesses ready to move forward.</p>
          <div className="heroActions"><a className="primaryButton" href="#work">Explore selected work</a><a className="textLink" href="#about">Meet the studio</a></div>
        </div>
        <div className="heroStage" aria-hidden="true">
          <div className="stageGlow"/>
          <div className="stagePanel panelBack"><span>DS / LAB</span><b>FORM<br/>FOLLOWS<br/>FUNCTION.</b><small>DESIGN SYSTEMS · 2026</small></div>
          <div className="stagePanel panelFront"><div className="panelTop"><span>D&apos;SAFE</span><span>CREATIVE TECHNOLOGY</span></div><div className="panelMonogram">D<span>’</span></div><div className="panelBottom"><b>MAKE IT<br/>MEAN SOMETHING.</b><small>STRATEGY / DESIGN / BUILD</small></div></div>
          <div className="stageOrbit orbitA"/><div className="stageOrbit orbitB"/>
          <div className="stageNote noteA">BUILT WITH INTENT</div><div className="stageNote noteB">ENGINEERED TO LAST</div>
        </div>
        <div className="heroFoot"><span>SCROLL TO EXPLORE</span><span className="footRule"/><span>DESIGN · ENGINEERING · EXPERIENCE</span></div>
      </section>

      <section className="intro sectionPad" id="about">
        <div className="sectionLabel" data-reveal>01 / THE STUDIO</div>
        <div className="introBody" data-reveal><h2>Digital should<br/>feel <em>considered.</em></h2><div><p>D&apos;SafeLabs is an independent digital product and creative technology studio. We turn ambitious ideas into useful, distinctive digital experiences through clear thinking, purposeful design and dependable engineering.</p><a className="underLink" href="#services">What we bring to the table</a></div></div>
      </section>

      <section className="work sectionPad" id="work">
        <div className="sectionLabel" data-reveal>02 / SELECTED WORK</div>
        <header className="sectionHeader" data-reveal><h2>Real work.<br/><em>Real-world impact.</em></h2><p>Digital products shaped around real businesses, people and needs.</p></header>
        <div className="projectList">
          {projects.map((project, index) => (
            <article className="project" key={project.id} data-reveal>
              <div className="projectMeta"><span>{String(index + 1).padStart(2, "0")}</span><small>{project.category}</small></div>
              <div className={`projectVisual tone-${index % 5}`}>
                {project.image_url ? <img className="projectPhoto" src={project.image_url} alt={`${project.name} project`} loading="lazy"/> : <div className="projectArtwork"><span className="artworkIndex">DS / {String(index + 1).padStart(2, "0")}</span><strong>{project.name}</strong><small>{project.category}</small><i/></div>}
                <span className="visualCaption">SELECTED PROJECT / {String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="projectInfo"><h3>{project.name}</h3><p>{project.description}</p>{project.website_url && <a className="projectVisit" href={project.website_url} target="_blank" rel="noreferrer">Visit live project</a>}</div>
            </article>
          ))}
          {projects.length === 0 && <p className="emptyWork">Selected projects are being prepared. Please check back shortly.</p>}
        </div>
      </section>

      <section className="services sectionPad" id="services">
        <div className="sectionLabel" data-reveal>03 / CAPABILITIES</div>
        <header className="sectionHeader" data-reveal><h2>One studio.<br/><em>Room to build.</em></h2><p>From a sharp first idea to a complete digital platform, we make technology work for the business behind it.</p></header>
        <div className="serviceList">{services.map((service, index) => <div className="serviceRow" key={service} data-reveal><small>0{index + 1}</small><b>{service}</b></div>)}</div>
      </section>

      <section className="closing" data-reveal>
        <div className="sectionLabel">04 / THE NEXT MOVE</div>
        <h2>Have a good idea?<br/><em>Let's give it form.</em></h2>
        <p>Tell us what you are looking to build. We&apos;ll help you work out the right digital direction.</p>
        <button className="primaryButton" onClick={() => setAssistantOpen(true)}>Start a conversation</button>
      </section>

      <footer>
        <a className="logo" href="#"><i>D&apos;</i>SafeLabs</a>
        <p>Thoughtful design.<br/>Technology with purpose.</p>
        <a className="footerTop" href="#">BACK TO TOP</a>
        <a className="footerAdmin" href="/admin">ADMIN</a>
        <small>© 2026 D&apos;SafeLabs. ALL RIGHTS RESERVED.</small>
      </footer>

      {assistantOpen && <div className="assistantShade" onClick={(event) => { if (event.target === event.currentTarget) setAssistantOpen(false); }}>
        <section className="assistantPanel" role="dialog" aria-modal="true" aria-labelledby="assistantTitle">
          <div className="assistantHead"><span>D&apos;SAFE LABS / PROJECT ENQUIRY</span><button aria-label="Close enquiry" onClick={() => setAssistantOpen(false)}>×</button></div>
          <div className="assistantContent"><small>FIRST, THE BIG PICTURE</small><h2 id="assistantTitle">What do you want<br/>to <em>build?</em></h2><p>Choose the closest fit. You can copy this brief and send it to the studio.</p>
            <div className="needChoices">{["A business website", "An online store", "A marketplace or platform", "An AI-powered product", "A custom web application"].map((need) => <button className={selectedNeed === need ? "selected" : ""} key={need} onClick={() => { setSelectedNeed(need); setCopied(false); }}>{need}<span>{selectedNeed === need ? "SELECTED" : "CHOOSE"}</span></button>)}</div>
            {selectedNeed && <button className="copyBrief" onClick={copyBrief}>{copied ? "Brief copied" : "Copy project brief"}</button>}
          </div>
          <div className="assistantFoot">D&apos;SAFELABS / PROJECT ENQUIRY</div>
        </section>
      </div>}
    </main>
  );
}
