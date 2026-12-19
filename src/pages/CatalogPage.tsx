import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import { supabase } from '../lib/supabase';
import { initialProjects, type Project } from '../data/projects';

const projectImages: Record<string, string> = {
  'dsafemarket': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=88',
  'naijaroof': 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=88',
  'fixflow': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=88',
  'prestige-autos': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=88',
  'adunni-prestige': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=88',
};

function imageFor(project: Project) {
  if (project.image) return project.image;
  const key = project.id.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const nameKey = project.name.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');
  return projectImages[key] || projectImages[nameKey] || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=88';
}

export default function CatalogPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [active, setActive] = useState('All');

  useEffect(() => {
    const client = supabase;
    if (!client) return;

    const load = async () => {
      const { data, error } = await client
        .from('portfolio_projects')
        .select('id,name,category,description,website_url,image_url,sort_order,is_published')
        .order('sort_order', { ascending: true });

      if (!error && data?.length) {
        setProjects(data.map((project: any) => ({
          id: String(project.id),
          name: project.name,
          type: project.category || 'Digital product',
          description: project.description || '',
          url: project.website_url || '',
          year: '2026',
          featured: !!project.is_published,
          image: project.image_url || '',
        })));
      } else if (!error && data?.length === 0) {
        setProjects(initialProjects);
      }
    };

    void load();
    const channel = client
      .channel('catalog-projects-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_projects' }, () => void load())
      .subscribe();

    return () => { void client.removeChannel(channel); };
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map(project => project.type).filter(Boolean)))],
    [projects],
  );
  const visible = useMemo(
    () => projects.filter(project => active === 'All' || project.type === active),
    [projects, active],
  );

  return (
    <main className="catalog-page">
      <Header />
      <section className="catalog-hero">
        <div className="catalog-hero-copy">
          <span className="eyebrow">D’SAFELABS / PROJECT CATALOG</span>
          <h1>Ideas made<br /><em>into impact.</em></h1>
          <p>A closer look at the digital platforms, products and experiences we’ve brought to life.</p>
        </div>
        <div className="catalog-hero-foot">
          <span>THE COMPLETE COLLECTION</span>
          <span>{String(projects.length).padStart(2, '0')} PROJECTS</span>
        </div>
      </section>

      <section className="catalog-library" aria-label="D’SafeLabs project collection">
        <div className="catalog-toolbar">
          <div className="catalog-toolbar-title">
            <span className="eyebrow">SELECTED AND BUILT</span>
            <h2>The <em>collection.</em></h2>
            <p>Explore our work across industries and digital disciplines.</p>
          </div>
          <div className="catalog-filters" aria-label="Filter projects by category">
            {categories.map(category => (
              <button
                type="button"
                key={category}
                className={active === category ? 'active' : ''}
                aria-pressed={active === category}
                onClick={() => setActive(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-results-line">
          <span>{active === 'All' ? 'ALL PROJECTS' : active.toUpperCase()}</span>
          <span>{String(visible.length).padStart(2, '0')} RESULTS</span>
        </div>

        {visible.length > 0 ? (
          <div className="catalog-grid">
            {visible.map((project, index) => (
              <article className="catalog-card" key={project.id}>
                <div className="catalog-card-visual">
                  {project.url ? (
                    <a className="catalog-card-image" href={project.url} target="_blank" rel="noreferrer" aria-label={'Visit ' + project.name}>
                      <img src={imageFor(project)} alt={project.name + ' project preview'} loading="lazy" />
                    </a>
                  ) : (
                    <div className="catalog-card-image" aria-label={project.name + ' project preview'}>
                      <img src={imageFor(project)} alt={project.name + ' project preview'} loading="lazy" />
                    </div>
                  )}
                  <span className="catalog-card-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="catalog-card-category">{project.type}</span>
                  {project.url && <span className="catalog-card-open" aria-hidden="true">↗</span>}
                </div>
                <div className="catalog-card-info">
                  <div className="catalog-card-heading">
                    <h3>{project.name}</h3>
                    <span>{project.year}</span>
                  </div>
                  <p>{project.description}</p>
                  {project.url && <a className="catalog-visit-link" href={project.url} target="_blank" rel="noreferrer">Visit live project <span aria-hidden="true">↗</span></a>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <span>NO PROJECTS FOUND</span>
            <p>There are no projects in this category yet.</p>
            <button type="button" onClick={() => setActive('All')}>View all projects</button>
          </div>
        )}
      </section>
      <footer className="catalog-footer">
        <a className="wordmark" href="/">D’Safe<span>Labs</span><i>.</i></a>
        <span>THOUGHTFUL BY DESIGN. BUILT WITH PURPOSE.</span>
        <a href="/#contact">Start a conversation</a>
      </footer>
    </main>
  );
}
