import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

export default function Profile() {
  const { user, token, loading: authLoading } = useAuth();
  const [tab, setTab] = useState('submissions');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ full_name: '', phone: '', city: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '' });
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    if (token) {
      api.getUserListings(token).then(setListings).catch(() => {}).finally(() => setLoading(false));
    }
  }, [token]);

  useEffect(() => {
    if (user) setProfileForm({ full_name: user.full_name || '', phone: user.phone || '', city: user.city || '' });
  }, [user]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/auth?redirect=/profile" replace />;

  const appraised = listings.filter(l => l.status === 'appraised');

  async function handleAccept(id) {
    try {
      await api.acceptOffer(id, token);
      setListings(prev => prev.map(l => l.id === id ? { ...l, status: 'accepted' } : l));
    } catch {}
  }

  async function handleDecline(id) {
    try {
      await api.declineOffer(id, token);
      setListings(prev => prev.map(l => l.id === id ? { ...l, status: 'pending' } : l));
    } catch {}
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    try {
      await api.updateProfile(profileForm, token);
      setMsg('Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    try {
      await api.changePassword(passwordForm, token);
      setPwMsg('Password changed!');
      setPasswordForm({ current_password: '', new_password: '' });
      setTimeout(() => setPwMsg(''), 3000);
    } catch (err) {
      setPwMsg(err.message);
    }
  }

  const tabs = [
    { id: 'submissions', label: 'My Submissions' },
    { id: 'appraisals', label: `Appraisals${appraised.length ? ` (${appraised.length})` : ''}` },
    { id: 'settings', label: 'Profile Settings' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-forest mb-2">Dashboard</h1>
      <p className="text-forest/60 mb-8">Welcome back, {user.full_name}</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-cream-dark rounded-card p-1 mb-8 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2.5 px-4 rounded-[10px] font-semibold text-sm transition-all whitespace-nowrap ${tab === t.id ? 'bg-white text-forest shadow-sm' : 'text-forest/50 hover:text-forest/70'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Submissions tab */}
      {tab === 'submissions' && (
        loading ? (
          <div className="animate-pulse space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-16 bg-cream-dark rounded-card" />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-16 text-forest/40">
            <p className="text-lg mb-4">You haven't submitted any furniture yet.</p>
            <a href="/sell" className="btn-primary">Submit Your First Piece</a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-semibold text-forest/50 uppercase tracking-wider border-b border-cream-dark">
                  <th className="pb-3 pr-4">Item</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Asking</th>
                  <th className="pb-3 pr-4">Offer</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Date</th>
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
                    <td className="py-3 pr-4 text-sm text-forest/60">{l.category}</td>
                    <td className="py-3 pr-4 text-sm text-forest/60">{l.asking_price ? `R${l.asking_price.toLocaleString()}` : '—'}</td>
                    <td className="py-3 pr-4 text-sm font-semibold text-terracotta">{l.appraisal_price ? `R${l.appraisal_price.toLocaleString()}` : '—'}</td>
                    <td className="py-3 pr-4"><StatusBadge status={l.status} /></td>
                    <td className="py-3 text-sm text-forest/50">{new Date(l.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Appraisals tab */}
      {tab === 'appraisals' && (
        appraised.length === 0 ? (
          <div className="text-center py-16 text-forest/40">
            <p className="text-lg">No pending appraisals right now.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appraised.map(l => (
              <div key={l.id} className="card p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                    {l.images?.[0] && <img src={l.images[0]} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-forest text-lg">{l.title}</h3>
                    <p className="text-sm text-forest/50 mt-1">{l.category} &middot; {l.condition}</p>
                    {l.appraisal_notes && <p className="text-sm text-forest/60 mt-2 italic">&ldquo;{l.appraisal_notes}&rdquo;</p>}
                    <div className="mt-3 flex items-center gap-4">
                      <div>
                        <span className="text-sm text-forest/50">Your asking:</span>{' '}
                        <span className="text-sm font-medium">{l.asking_price ? `R${l.asking_price.toLocaleString()}` : 'Not set'}</span>
                      </div>
                      <div>
                        <span className="text-sm text-forest/50">Our offer:</span>{' '}
                        <span className="text-lg font-display font-bold text-terracotta">R{l.appraisal_price?.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex sm:flex-col gap-2">
                    <button onClick={() => handleAccept(l.id)} className="btn-primary text-sm !px-5 !py-2">Accept</button>
                    <button onClick={() => handleDecline(l.id)} className="btn-outline text-sm !px-5 !py-2">Decline</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Settings tab */}
      {tab === 'settings' && (
        <div className="max-w-md space-y-8">
          <form onSubmit={handleProfileSave} className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-forest">Personal Info</h3>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Full Name</label>
              <input type="text" value={profileForm.full_name} onChange={e => setProfileForm(p => ({ ...p, full_name: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Phone</label>
              <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">City</label>
              <input type="text" value={profileForm.city} onChange={e => setProfileForm(p => ({ ...p, city: e.target.value }))} className="input-field" />
            </div>
            {msg && <p className={`text-sm ${msg.includes('updated') ? 'text-green-600' : 'text-red-500'}`}>{msg}</p>}
            <button type="submit" className="btn-primary">Save Changes</button>
          </form>

          <hr className="border-cream-dark" />

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-forest">Change Password</h3>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Current Password</label>
              <input type="password" value={passwordForm.current_password} onChange={e => setPasswordForm(p => ({ ...p, current_password: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">New Password</label>
              <input type="password" value={passwordForm.new_password} onChange={e => setPasswordForm(p => ({ ...p, new_password: e.target.value }))} className="input-field" />
            </div>
            {pwMsg && <p className={`text-sm ${pwMsg.includes('changed') ? 'text-green-600' : 'text-red-500'}`}>{pwMsg}</p>}
            <button type="submit" className="btn-primary">Update Password</button>
          </form>
        </div>
      )}
    </div>
  );
}
