export type Project = {
  id: string;
  name: string;
  type: string;
  description: string;
  url: string;
  year: string;
  featured: boolean;
  image?: string;
};

export const initialProjects: Project[] = [
  { id: 'dsafemarket', name: 'D’SafeMarket', type: 'Digital marketplace', description: 'A peer-to-peer marketplace connecting buyers and sellers through wallet payments, escrow protection and verified seller profiles.', url: 'https://dsafemarket.com.ng', year: '2026', featured: true },
  { id: 'naijaroof', name: 'NaijaRoof', type: 'Property technology', description: 'A property listing platform where people can discover properties and owners or agents can publish listings.', url: '', year: '2026', featured: true },
  { id: 'fixflow', name: 'FixFlow', type: 'Service management platform', description: 'A digital platform for organising service and maintenance requests, connecting customers with the people handling the work.', url: '', year: '2026', featured: true },
  { id: 'prestige-autos', name: 'Prestige Autos', type: 'Automotive marketplace', description: 'A car buying and selling platform that brings vehicle listings and prospective buyers together.', url: '', year: '2026', featured: true },
  { id: 'adunni-prestige', name: 'Adunni Prestige', type: 'Fashion ecommerce', description: 'A fashion ecommerce storefront for discovering collections and placing orders online.', url: 'https://adunniprestige.com.ng', year: '2026', featured: true },
];
