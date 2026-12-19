import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import { supabase } from '../lib/supabase';
import { initialProjects, type Project } from '../data/projects';

export default function CatalogPage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [active, setActive] = useState('All');
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const load = async () => {
      const { data, error } = await client.from('portfolio_projects').select('id,name,category,description,website_url,image_url,sort_order,is_published').order('sort_order');
      if (!error && data) setProjects(data.map((p: any) => ({ id: p.id, name: p.name, type: p.category || 'Digital product', description: p.description || '', url: p.website_url || '', year: '2026', featured: !!p.is_published, image: p.image_url || '' })));
    };
    load();
    const channel = client.channel('catalog-projects-live').on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_projects' }, load).subscribe();
    return () => { void client.removeChannel(channel); };
  }, []);
  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.map(p => p.type).filter(Boolean)))], [projects]);
  const visible = projects.filter(p => active === 'All' || p.type === active);
  return <main className="catalog-page"><Header/><section className="catalog-hero"><span className="eyebrow">DSAFELABS / PROJECT CATALOG</span><h1>Work that moves<br/><em>ideas forward.</em></h1><p>Explore the digital products, platforms and experiences created by D’SafeLabs.</p><div className="catalog-count">{String(projects.length).padStart(2, '0')} PROJECTS IN THE COLLECTION</div></section><section className="catalog-library"><div className="catalog-toolbar"><div><span className="eyebrow">THE FULL COLLECTION</span><h2>Explore our <em>work.</em></h2></div><div className="catalog-filters">{categories.map(category => <button key={category} className={active === category ? 'active' : ''} onClick={() => setActive(category)}>{category}</button>)}</div></div><div className="catalog-grid">{visible.map((project, index) => <article className="catalog-card" key={project.id}><a className="catalog-card-image" href={project.url || undefined} onClick={event => { if (!project.url) event.preventDefault(); }} aria-label={project.url ? 'Visit ' + project.name : project.name}><img src={project.image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85'} alt={project.name + ' project visual'}/><span>{String(index + 1).padStart(2, '0')} / {project.type}</span></a><div className="catalog-card-info"><h3>{project.name}</h3><p>{project.description}</p>{project.url && <a href={project.url} target="_blank" rel="noreferrer">Visit project ↗</a>}</div></article>)}</div>{!visible.length && <p className="no-projects">No projects in this category yet.</p>}</section></main>;
}
