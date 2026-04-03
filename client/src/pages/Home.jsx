import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/LoadingSkeleton';

function AnimatedCounter({ end, label, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef();
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let current = 0;
        const step = Math.max(1, Math.floor(end / 60));
        const timer = setInterval(() => {
          current += step;
          if (current >= end) { setCount(end); clearInterval(timer); }
          else setCount(current);
        }, 25);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-4xl md:text-5xl font-bold text-terracotta">{count.toLocaleString()}{suffix}</div>
      <div className="text-forest/60 mt-2 font-medium">{label}</div>
    </div>
  );
}

const steps = [
  { icon: '📸', title: 'Submit', desc: 'Share photos and details of your furniture' },
  { icon: '🔍', title: 'Appraisal', desc: 'We assess and make you a fair offer' },
  { icon: '🚚', title: 'We Collect', desc: 'Free pickup from your door' },
  { icon: '💰', title: 'You Get Paid', desc: 'Payment within 12 hours of collection' },
];

const testimonials = [
  { quote: 'ReFurn made it so easy to part with our old dining set. Fair price, zero hassle.', author: 'Sarah M.', city: 'Cape Town' },
  { quote: 'I found a stunning mid-century armchair for half the retail price. Looks brand new!', author: 'James K.', city: 'Johannesburg' },
  { quote: 'Love that my old furniture gets a second chance instead of going to landfill.', author: 'Priya N.', city: 'Durban' },
];

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getListings({ limit: 6 }).then(data => setListings(data.listings)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-forest overflow-hidden">
        <div className="grain-overlay absolute inset-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative z-10">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl md:text-6xl font-bold text-cream leading-tight">
              Give your furniture a second life.
            </h1>
            <p className="text-cream/70 text-lg md:text-xl mt-6 leading-relaxed">
              Sell your pre-loved pieces to us. We refurbish them with care and find them a loving new home. Good for your wallet, great for the planet.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link to="/sell" className="btn-primary text-lg !px-8 !py-4">
                Sell Your Furniture
              </Link>
              <Link to="/shop" className="bg-cream/10 text-cream px-8 py-4 rounded-card font-semibold hover:bg-cream/20 transition-all duration-200 inline-flex items-center">
                Browse Collection &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-forest text-center mb-4">
            How It Works
          </h2>
          <p className="text-forest/60 text-center max-w-xl mx-auto mb-12">
            Four simple steps from your home to a new home.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center group">
                <div className="w-16 h-16 mx-auto mb-4 bg-cream rounded-full flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                  {step.icon}
                </div>
                <div className="text-xs font-bold text-terracotta uppercase tracking-wider mb-2">Step {i + 1}</div>
                <h3 className="font-display text-xl font-semibold text-forest mb-2">{step.title}</h3>
                <p className="text-forest/60 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/sell" className="btn-primary">
              How much could you get? &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl font-bold text-forest">Featured Pieces</h2>
              <p className="text-forest/60 mt-1">Freshly refurbished and ready for a new home.</p>
            </div>
            <Link to="/shop" className="btn-outline hidden sm:inline-flex">View All &rarr;</Link>
          </div>
          {loading ? (
            <ListingGridSkeleton />
          ) : listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-forest/40">
              <p className="text-lg">No listings yet. Check back soon!</p>
            </div>
          )}
          <div className="text-center mt-8 sm:hidden">
            <Link to="/shop" className="btn-outline">View All &rarr;</Link>
          </div>
        </div>
      </section>

      {/* Impact counter */}
      <section className="py-20 bg-forest relative">
        <div className="grain-overlay absolute inset-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="font-display text-3xl font-bold text-cream text-center mb-12">Our Impact</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedCounter end={1247} label="Pieces Saved from Landfill" />
            <AnimatedCounter end={38} label="Tonnes of CO₂ Prevented" />
            <AnimatedCounter end={890} label="Happy Customers" suffix="+" />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-forest text-center mb-12">What Our Community Says</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-cream p-8 rounded-card relative">
                <div className="text-terracotta text-5xl font-display absolute -top-2 left-6">&ldquo;</div>
                <p className="text-forest/80 italic leading-relaxed mt-4">{t.quote}</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest/10 flex items-center justify-center font-display font-bold text-forest">
                    {t.author[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-forest text-sm">{t.author}</div>
                    <div className="text-forest/50 text-xs">{t.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
