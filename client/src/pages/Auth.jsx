import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(searchParams.get('mode') === 'signup');
  const [form, setForm] = useState({ full_name: '', email: searchParams.get('email') || '', password: '', city: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        if (!form.full_name || !form.email || !form.password) {
          setError('Please fill in all required fields');
          setLoading(false);
          return;
        }
        const data = await api.register(form);
        login(data.token, data.user);
      } else {
        if (!form.email || !form.password) {
          setError('Please enter email and password');
          setLoading(false);
          return;
        }
        const data = await api.login({ email: form.email, password: form.password });
        login(data.token, data.user);
      }

      const redirect = searchParams.get('redirect') || '/profile';
      navigate(redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-forest">
            {isSignup ? 'Create an Account' : 'Welcome Back'}
          </h1>
          <p className="text-forest/60 mt-2">
            {isSignup ? 'Join the ReFurn community' : 'Sign in to your account'}
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-cream-dark rounded-card p-1 mb-8">
          <button
            onClick={() => { setIsSignup(false); setError(''); }}
            className={`flex-1 py-2.5 rounded-[10px] font-semibold text-sm transition-all duration-300 ${!isSignup ? 'bg-white text-forest shadow-sm' : 'text-forest/50'}`}
          >
            Log In
          </button>
          <button
            onClick={() => { setIsSignup(true); setError(''); }}
            className={`flex-1 py-2.5 rounded-[10px] font-semibold text-sm transition-all duration-300 ${isSignup ? 'bg-white text-forest shadow-sm' : 'text-forest/50'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Full Name *</label>
              <input type="text" value={form.full_name} onChange={update('full_name')} className="input-field" placeholder="Your full name" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Email *</label>
            <input type="email" value={form.email} onChange={update('email')} className="input-field" placeholder="you@example.com" />
          </div>

          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Password *</label>
            <input type="password" value={form.password} onChange={update('password')} className="input-field" placeholder="Min 6 characters" />
          </div>

          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">City</label>
              <input type="text" value={form.city} onChange={update('city')} className="input-field" placeholder="e.g. Cape Town" />
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-card text-sm">{error}</div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5 disabled:opacity-60">
            {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
