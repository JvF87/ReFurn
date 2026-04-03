import { useState, useEffect } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function Admin() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selected, setSelected] = useState(null);
  const [appraisalForm, setAppraisalForm] = useState({ appraisal_price: '', appraisal_notes: '', resale_price: '', status: '' });
  const [loading, setLoading] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);

  function tryLogin(e) {
    e.preventDefault();
    setError('');
    api.getAdminStats(password)
      .then(s => { setStats(s); setAuthed(true); loadListings('pending'); })
      .catch(() => setError('Invalid admin password'));
  }

  function loadListings(status) {
    setStatusFilter(status);
    api.getAdminListings(password, status).then(setListings).catch(() => {});
  }

  function openItem(item) {
    setSelected(item);
    setGalleryIdx(0);
    if (item.status === 'pending') {
      setAppraisalForm({ appraisal_price: '', appraisal_notes: '', resale_price: '', status: 'appraised' });
    } else if (item.status === 'accepted') {
      setAppraisalForm({ appraisal_price: '', appraisal_notes: '', resale_price: '', status: 'collected' });
    } else if (item.status === 'collected') {
      setAppraisalForm({ appraisal_price: '', appraisal_notes: '', resale_price: item.resale_price || '', status: 'listed' });
    }
  }

  async function handleUpdate() {
    if (!selected) return;
    setLoading(true);
    try {
      const body = { status: appraisalForm.status };
      if (appraisalForm.appraisal_price) body.appraisal_price = appraisalForm.appraisal_price;
      if (appraisalForm.appraisal_notes) body.appraisal_notes = appraisalForm.appraisal_notes;
      if (appraisalForm.resale_price) body.resale_price = appraisalForm.resale_price;

      await api.updateAdminListing(selected.id, body, password);
      setSelected(null);
      loadListings(statusFilter);
      api.getAdminStats(password).then(setStats);
    } catch {}
    setLoading(false);
  }

  if (!authed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <form onSubmit={tryLogin} className="w-full max-w-sm space-y-4">
          <h1 className="font-display text-2xl font-bold text-forest text-center">Admin Panel</h1>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            className="input-field" placeholder="Enter admin password" autoFocus />
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button type="submit" className="btn-secondary w-full">Access Admin</button>
        </form>
      </div>
    );
  }

  const statCards = [
    { label: 'Total', value: stats?.total, color: 'bg-forest' },
    { label: 'Pending', value: stats?.pending, color: 'bg-amber-500' },
    { label: 'Active', value: stats?.active, color: 'bg-teal-500' },
    { label: 'Sold', value: stats?.sold, color: 'bg-gray-500' },
  ];

  const tabs = [
    { status: 'pending', label: 'Pending' },
    { status: 'accepted', label: 'Accepted' },
    { status: 'collected', label: 'Collected' },
    { status: 'listed', label: 'Listed' },
    { status: 'sold', label: 'Sold' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-forest mb-8">Admin Panel</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(s => (
          <div key={s.label} className="card p-5">
            <div className="text-sm text-forest/50 mb-1">{s.label}</div>
            <div className="font-display text-3xl font-bold text-forest">{s.value || 0}</div>
          </div>
        ))}
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button key={t.status} onClick={() => loadListings(t.status)}
            className={`px-4 py-2 rounded-card text-sm font-semibold whitespace-nowrap transition-colors ${statusFilter === t.status ? 'bg-forest text-white' : 'bg-white text-forest/60 hover:bg-cream-dark'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Listings table */}
      {listings.length === 0 ? (
        <div className="text-center py-12 text-forest/40">No {statusFilter} listings.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-semibold text-forest/50 uppercase tracking-wider border-b border-cream-dark">
                <th className="pb-3 pr-4">Item</th>
                <th className="pb-3 pr-4">Seller</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Condition</th>
                <th className="pb-3 pr-4">Asking</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-dark">
              {listings.map(l => (
                <tr key={l.id} className="hover:bg-cream/50 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                        {l.images?.[0] && <img src={l.images[0]} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <span className="font-medium text-forest text-sm">{l.title}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-sm text-forest/60">{l.seller_name}</td>
                  <td className="py-3 pr-4 text-sm text-forest/60">{l.category}</td>
                  <td className="py-3 pr-4 text-sm text-forest/60">{l.condition}</td>
                  <td className="py-3 pr-4 text-sm text-forest/60">{l.asking_price ? `R${l.asking_price.toLocaleString()}` : '—'}</td>
                  <td className="py-3 pr-4"><StatusBadge status={l.status} /></td>
                  <td className="py-3">
                    <button onClick={() => openItem(l)} className="text-sm font-semibold text-terracotta hover:text-terracotta-dark transition-colors">
                      {l.status === 'pending' ? 'Appraise' : 'Manage'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Appraisal / Manage Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.status === 'pending' ? 'Appraise Item' : 'Manage Item'}>
        {selected && (
          <div className="space-y-4">
            {/* Image gallery */}
            {selected.images?.length > 0 && (
              <div>
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-cream-dark mb-2">
                  <img src={selected.images[galleryIdx]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {selected.images.map((img, i) => (
                    <button key={i} onClick={() => setGalleryIdx(i)}
                      className={`aspect-square rounded overflow-hidden border-2 ${i === galleryIdx ? 'border-terracotta' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-forest/50">Title:</span> <span className="font-medium">{selected.title}</span></div>
              <div><span className="text-forest/50">Category:</span> <span className="font-medium">{selected.category}</span></div>
              <div><span className="text-forest/50">Condition:</span> <span className="font-medium">{selected.condition}</span></div>
              <div><span className="text-forest/50">Location:</span> <span className="font-medium">{selected.location}</span></div>
              <div><span className="text-forest/50">Asking:</span> <span className="font-medium">{selected.asking_price ? `R${selected.asking_price.toLocaleString()}` : '—'}</span></div>
              <div><span className="text-forest/50">Seller:</span> <span className="font-medium">{selected.seller_name}</span></div>
            </div>
            {selected.description && <p className="text-sm text-forest/70">{selected.description}</p>}

            <hr className="border-cream-dark" />

            {selected.status === 'pending' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-forest/80 mb-1">Our Offer Price (R)</label>
                  <input type="number" value={appraisalForm.appraisal_price}
                    onChange={e => setAppraisalForm(p => ({ ...p, appraisal_price: e.target.value }))}
                    className="input-field" placeholder="e.g. 3500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest/80 mb-1">Notes for Seller</label>
                  <textarea rows={3} value={appraisalForm.appraisal_notes}
                    onChange={e => setAppraisalForm(p => ({ ...p, appraisal_notes: e.target.value }))}
                    className="input-field" placeholder="Appraisal notes..." />
                </div>
              </>
            )}

            {(selected.status === 'collected' || selected.status === 'accepted') && selected.status === 'collected' && (
              <div>
                <label className="block text-sm font-medium text-forest/80 mb-1">Resale Price (R)</label>
                <input type="number" value={appraisalForm.resale_price}
                  onChange={e => setAppraisalForm(p => ({ ...p, resale_price: e.target.value }))}
                  className="input-field" placeholder="e.g. 6000" />
              </div>
            )}

            <button onClick={handleUpdate} disabled={loading} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Updating...' : `Mark as ${appraisalForm.status}`}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
