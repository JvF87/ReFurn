import { Link } from 'react-router-dom';
import ConditionBadge from './ConditionBadge';

export default function ListingCard({ listing }) {
  const price = listing.resale_price || listing.asking_price;
  const image = listing.images?.[0] || 'https://picsum.photos/400/300?random=0';

  return (
    <Link to={`/listing/${listing.id}`} className="card group overflow-hidden block">
      <div className="aspect-[4/3] overflow-hidden bg-cream-dark relative">
        <img
          src={image}
          alt={listing.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <ConditionBadge condition={listing.condition} />
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-forest text-lg leading-tight mb-1 group-hover:text-terracotta transition-colors">
          {listing.title}
        </h3>
        <p className="text-sm text-forest/50 mb-3 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {listing.location}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-display text-xl font-bold text-terracotta">R{price?.toLocaleString()}</span>
          <span className="text-sm font-medium text-forest/60 group-hover:text-terracotta transition-colors">
            View Item &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
