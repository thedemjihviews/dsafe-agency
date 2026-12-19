import { useState } from 'react';
import { ArrowUpRight, Layers3, ShoppingBag, Building2, BriefcaseBusiness, MonitorSmartphone, Wrench, LayoutDashboard } from 'lucide-react';
import Header from '../components/Header';

const templates = [
  { id: 'commerce', name: 'Commerce', type: 'Ecommerce', description: 'A considered storefront for products, collections and online orders.', icon: ShoppingBag, tone: 'commerce', label: 'SELL ONLINE' },
  { id: 'property', name: 'Property', type: 'Real estate', description: 'A clear property discovery experience with listings and useful details.', icon: Building2, tone: 'property', label: 'LIST & DISCOVER' },
  { id: 'business', name: 'Business', type: 'Company', description: 'A confident digital home for a company, its services and its work.', icon: BriefcaseBusiness, tone: 'business', label: 'PRESENT YOUR BUSINESS' },
  { id: 'portfolio', name: 'Portfolio', type: 'Personal brand', description: 'A visual portfolio to present projects, experience and selected work.', icon: Layers3, tone: 'portfolio', label: 'SHOWCASE YOUR WORK' },
  { id: 'saas', name: 'SaaS product', type: 'Software', description: 'A product-led website for explaining software and converting visitors.', icon: LayoutDashboard, tone: 'saas', label: 'PRESENT A PRODUCT' },
  { id: 'services', name: 'Services', type: 'Service business', description: 'A structured website to explain services and help customers take action.', icon: Wrench, tone: 'services', label: 'GET MORE ENQUIRIES' },
];

const filters = ['All', 'Ecommerce', 'Real estate', 'Company', 'Personal brand', 'Software', 'Service business'];

export default function TemplatesPage() {
  const [active, setActive] = useState('All');
  const visible = templates.filter((template) => active === 'All' || template.type === active);

  return (
    <main className="templates-page">
      <Header />
      <section className="templates-hero">
        <span className="eyebrow">DSAFELABS / TEMPLATE LIBRARY</span>
        <div className="templates-hero-layout">
          <div>
            <h1>Start with a<br /><em>strong foundation.</em></h1>
            <p>Explore website starting points for different ideas and industries. Choose a direction, then shape it around what you want to build.</p>
          </div>
          <div className="templates-hero-mark" aria-hidden="true"><Layers3 size={68} strokeWidth={1}/><span>DESIGN<br/>STARTING POINTS</span></div>
        </div>
        <div className="templates-count"><span>OUR TEMPLATE COLLECTION</span><span>{String(templates.length).padStart(2, '0')} STARTING POINTS</span></div>
      </section>
      <section className="templates-library">
        <div className="templates-toolbar">
          <div><span className="eyebrow">BROWSE TEMPLATES</span><h2>Find your <em>starting point.</em></h2></div>
          <div className="template-filters" aria-label="Filter templates">
            {filters.map((filter) => <button key={filter} className={active === filter ? 'active' : ''} onClick={() => setActive(filter)}>{filter}</button>)}
          </div>
        </div>
        <div className="template-grid">
          {visible.map((template, index) => {
            const Icon = template.icon;
            return (
              <article className="template-card" key={template.id}>
                <div className={`template-preview template-preview--${template.tone}`}>
                  <div className="template-preview-top"><span>D’SafeLabs / {template.name}</span><span>{String(index + 1).padStart(2, '0')}</span></div>
                  <div className="template-preview-art"><Icon size={45} strokeWidth={1.1}/><span>{template.label}</span></div>
                  <div className="template-preview-bottom"><i/><i/><i/></div>
                </div>
                <div className="template-card-info">
                  <div><span>{template.type}</span><h3>{template.name}</h3><p>{template.description}</p></div>
                  <a href={`/conversation?template=${template.id}`} aria-label={`Use ${template.name} template`}>Use template <ArrowUpRight size={16}/></a>
                </div>
              </article>
            );
          })}
        </div>
        <div className="templates-bottom-note"><span>HAVE A DIFFERENT IDEA?</span><p>Start with a blank direction and shape something entirely your own.</p><a href="/conversation">Discuss your idea <ArrowUpRight size={16}/></a></div>
      </section>
    </main>
  );
}
