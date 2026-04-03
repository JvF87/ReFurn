import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-forest text-white/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="mb-4">
              <svg className="h-8" viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g transform="translate(0, 4)">
                  <path d="M8 28V12C8 8 10 6 14 6C18 6 20 8 20 12V18H12" stroke="#C4612A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <path d="M20 18C20 22 18 26 14 28" stroke="#F5EFE0" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                  <path d="M5 28H23" stroke="#F5EFE0" strokeWidth="2.5" strokeLinecap="round"/>
                </g>
                <text x="32" y="29" fontFamily="'Playfair Display', serif" fontWeight="700" fontSize="26" fill="#C4612A">Re</text>
                <text x="72" y="29" fontFamily="'Playfair Display', serif" fontWeight="700" fontSize="26" fill="#F5EFE0">Furn</text>
              </svg>
            </div>
            <p className="text-white/60 max-w-sm">
              Giving quality furniture a second life. Sustainable, beautiful, and better for the planet.
            </p>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/shop" className="hover:text-terracotta transition-colors">Shop</Link></li>
              <li><Link to="/sell" className="hover:text-terracotta transition-colors">Sell Your Furniture</Link></li>
              <li><Link to="/auth" className="hover:text-terracotta transition-colors">Sign In</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-white/60">
              <li>hello@refurn.co.za</li>
              <li>Cape Town, South Africa</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-8 text-center text-white/40 text-sm">
          &copy; {new Date().getFullYear()} ReFurn. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
