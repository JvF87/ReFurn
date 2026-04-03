import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
    setOpen(false);
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/sell', label: 'Sell' },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-cream-dark sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex-shrink-0" onClick={() => setOpen(false)}>
            <Logo className="h-8" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className="text-forest/70 hover:text-forest font-medium transition-colors">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link to="/profile" className="text-forest/70 hover:text-forest font-medium transition-colors">
                  {user.full_name}
                </Link>
                <button onClick={handleLogout} className="btn-outline text-sm !px-4 !py-2">Log Out</button>
              </>
            ) : (
              <>
                <Link to="/auth" className="text-forest/70 hover:text-forest font-medium transition-colors">Log In</Link>
                <Link to="/auth?mode=signup" className="btn-primary text-sm !px-4 !py-2">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            <div className="w-6 flex flex-col gap-1.5">
              <span className={`block h-0.5 bg-forest transition-all duration-300 ${open ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`block h-0.5 bg-forest transition-all duration-300 ${open ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 bg-forest transition-all duration-300 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden overflow-hidden transition-all duration-300 ${open ? 'max-h-80' : 'max-h-0'}`}>
        <div className="px-4 pb-4 space-y-2">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="block py-2 text-forest/70 hover:text-forest font-medium">
              {l.label}
            </Link>
          ))}
          <hr className="border-cream-dark" />
          {user ? (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="block py-2 text-forest font-medium">
                {user.full_name}
              </Link>
              <button onClick={handleLogout} className="block py-2 text-terracotta font-medium">Log Out</button>
            </>
          ) : (
            <>
              <Link to="/auth" onClick={() => setOpen(false)} className="block py-2 text-forest font-medium">Log In</Link>
              <Link to="/auth?mode=signup" onClick={() => setOpen(false)} className="block py-2 text-terracotta font-medium">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
