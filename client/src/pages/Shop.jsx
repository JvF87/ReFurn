import { useState, useEffect } from 'react';
import { api } from '../api';
import ListingCard from '../components/ListingCard';
import { ListingGridSkeleton } from '../components/LoadingSkeleton';

const categories = ['All', 'Sofa', 'Chair', 'Table', 'Wardrobe', 'Bed', 'Shelving', 'Other'];
const conditionOptions = ['All', 'Excellent', 'Good', 'Fair', 'Needs Work'];
const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function Shop() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    category: 'All', condition: 'All', sort: 'newest', page: 1,
    min_price: '', max_price: '',
  });
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = { page: filters.page, sort: filters.sort, limit: 12 };
    if (filters.category !== 'All') params.category = filters.category;
    if (filters.condition !== 'All') params.condition = filters.condition;
    if (filters.min_price) params.min_price = filters.min_price;
    if (filters.max_price) params.max_price = filters.max_price;

    api.getListings(params)
      .then(data => {
        setListings(data.listings);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  function setFilter(key, value) {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  }

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-forest mb-3 text-sm uppercase tracking-wider">Category</h3>
        <div className="space-y-1">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter('category', c)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.category === c ? 'bg-terracotta/10 text-terracotta font-semibold' : 'text-forest/70 hover:bg-cream-dark'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-forest mb-3 text-sm uppercase tracking-wider">Condition</h3>
        <div className="space-y-1">
          {conditionOptions.map(c => (
            <button key={c} onClick={() => setFilter('condition', c)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.condition === c ? 'bg-terracotta/10 text-terracotta font-semibold' : 'text-forest/70 hover:bg-cream-dark'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-forest mb-3 text-sm uppercase tracking-wider">Price Range</h3>
        <div className="flex gap-2 items-center">
          <input type="number" placeholder="Min" value={filters.min_price} onChange={e => setFilter('min_price', e.target.value)}
            className="input-field !py-2 text-sm" />
          <span className="text-forest/40">—</span>
          <input type="number" placeholder="Max" value={filters.max_price} onChange={e => setFilter('max_price', e.target.value)}
            className="input-field !py-2 text-sm" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest">Shop</h1>
          <p className="text-forest/60 mt-1">{total} refurbished {total === 1 ? 'piece' : 'pieces'} available</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileFilters(!mobileFilters)} className="lg:hidden btn-outline !px-3 !py-2 text-sm">
            Filters
          </button>
          <select value={filters.sort} onChange={e => setFilter('sort', e.target.value)} className="input-field !w-auto !py-2 text-sm">
            {sortOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <FilterPanel />
        </aside>

        {/* Mobile filters */}
        {mobileFilters && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="fixed inset-0 bg-forest/40" onClick={() => setMobileFilters(false)} />
            <div className="fixed right-0 top-0 bottom-0 w-72 bg-white p-6 overflow-y-auto shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-lg font-semibold">Filters</h2>
                <button onClick={() => setMobileFilters(false)} className="p-1 hover:bg-cream rounded-full">&times;</button>
              </div>
              <FilterPanel />
            </div>
          </div>
        )}

        {/* Grid */}
        <div className="flex-1">
          {loading ? (
            <ListingGridSkeleton count={6} />
          ) : listings.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {listings.map(l => <ListingCard key={l.id} listing={l} />)}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                      className={`w-10 h-10 rounded-card text-sm font-semibold transition-colors ${p === filters.page ? 'bg-terracotta text-white' : 'bg-white text-forest/60 hover:bg-cream-dark'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🪑</div>
              <h3 className="font-display text-xl font-semibold text-forest mb-2">No pieces found</h3>
              <p className="text-forest/50">Try adjusting your filters or check back soon.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
