import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import ConditionBadge from '../components/ConditionBadge';
import ListingCard from '../components/ListingCard';
import Modal from '../components/Modal';

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiry, setEnquiry] = useState({ name: '', email: '', phone: '', message: '' });
  const [enquiryStatus, setEnquiryStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    setMainImage(0);
    api.getListing(id)
      .then(data => setListing(data))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleEnquiry(e) {
    e.preventDefault();
    try {
      await api.enquire(id, enquiry);
      setEnquiryStatus('success');
      setEnquiry({ name: '', email: '', phone: '', message: '' });
    } catch {
      setEnquiryStatus('error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/3] bg-cream-dark rounded-card" />
          <div className="space-y-4">
            <div className="h-8 bg-cream-dark rounded w-3/4" />
            <div className="h-6 bg-cream-dark rounded w-1/3" />
            <div className="h-20 bg-cream-dark rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="text-center py-20">
        <h2 className="font-display text-2xl font-bold text-forest mb-2">Listing Not Found</h2>
        <Link to="/shop" className="btn-primary mt-4">Back to Shop</Link>
      </div>
    );
  }

  const price = listing.resale_price || listing.asking_price;
  const dims = listing.dimensions ? listing.dimensions.split(' x ') : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/shop" className="inline-flex items-center gap-1 text-forest/60 hover:text-forest text-sm mb-6 transition-colors">
        &larr; Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div>
          <div className="aspect-[4/3] rounded-card overflow-hidden bg-cream-dark mb-3">
            <img src={listing.images?.[mainImage] || 'https://picsum.photos/800/600'} alt={listing.title}
              className="w-full h-full object-cover" />
          </div>
          {listing.images?.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {listing.images.map((img, i) => (
                <button key={i} onClick={() => setMainImage(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${i === mainImage ? 'border-terracotta' : 'border-transparent hover:border-cream-dark'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="font-display text-2xl md:text-3xl font-bold text-forest">{listing.title}</h1>
            <ConditionBadge condition={listing.condition} />
          </div>
          <p className="text-forest/50 flex items-center gap-1 mb-4">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {listing.location}
          </p>

          <div className="font-display text-3xl font-bold text-terracotta mb-6">R{price?.toLocaleString()}</div>

          {listing.description && (
            <div className="mb-6">
              <h3 className="font-semibold text-forest mb-2">Description</h3>
              <p className="text-forest/70 leading-relaxed whitespace-pre-line">{listing.description}</p>
            </div>
          )}

          {dims && dims.length >= 3 && (
            <div className="mb-6">
              <h3 className="font-semibold text-forest mb-3">Dimensions</h3>
              <div className="grid grid-cols-3 gap-3">
                {[['Width', dims[0]], ['Depth', dims[1]], ['Height', dims[2]]].map(([label, val]) => (
                  <div key={label} className="bg-cream rounded-card p-3 text-center">
                    <div className="text-xs text-forest/50 uppercase tracking-wider">{label}</div>
                    <div className="font-display font-semibold text-forest mt-1">{val.trim()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => setEnquiryOpen(true)} className="btn-primary w-full text-lg !py-4">
            Enquire / Reserve
          </button>
        </div>
      </div>

      {/* Related */}
      {listing.related?.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-2xl font-bold text-forest mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listing.related.map(r => <ListingCard key={r.id} listing={r} />)}
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      <Modal isOpen={enquiryOpen} onClose={() => { setEnquiryOpen(false); setEnquiryStatus(''); }} title="Enquire About This Item">
        {enquiryStatus === 'success' ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">✓</div>
            <p className="text-forest font-semibold">Enquiry sent! We'll be in touch.</p>
          </div>
        ) : (
          <form onSubmit={handleEnquiry} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Name *</label>
              <input type="text" required value={enquiry.name} onChange={e => setEnquiry(p => ({ ...p, name: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Email *</label>
              <input type="email" required value={enquiry.email} onChange={e => setEnquiry(p => ({ ...p, email: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Phone</label>
              <input type="tel" value={enquiry.phone} onChange={e => setEnquiry(p => ({ ...p, phone: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Message</label>
              <textarea rows={3} value={enquiry.message} onChange={e => setEnquiry(p => ({ ...p, message: e.target.value }))} className="input-field" placeholder="I'm interested in this piece..." />
            </div>
            {enquiryStatus === 'error' && <p className="text-red-500 text-sm">Failed to send. Please try again.</p>}
            <button type="submit" className="btn-primary w-full">Send Enquiry</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
