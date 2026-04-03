import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import ImageUploader from '../components/ImageUploader';
import LocationAutocomplete from '../components/LocationAutocomplete';

const categories = ['Sofa', 'Chair', 'Table', 'Wardrobe', 'Bed', 'Shelving', 'Other'];
const conditions = ['Excellent', 'Good', 'Fair', 'Needs Work'];
const windows = ['Morning', 'Afternoon', 'Flexible'];

export default function Sell() {
  const { user, token, login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [submittedAsGuest, setSubmittedAsGuest] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '', category: '', condition: '', description: '',
    width: '', depth: '', height: '', asking_price: '',
    full_name: '', email: '', phone: '', location: '', collection_window: 'Flexible',
    password: '',
  });
  const [images, setImages] = useState([]);

  // Pre-fill from auth if logged in
  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        full_name: prev.full_name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        location: prev.location || user.city || '',
      }));
    }
  }, [user]);

  function update(field) {
    return (e) => {
      setForm(prev => ({ ...prev, [field]: e.target.value }));
      setErrors(prev => ({ ...prev, [field]: '' }));
    };
  }

  function setField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  }

  function validateStep(s) {
    const errs = {};
    if (s === 1) {
      if (!form.title.trim()) errs.title = 'Title is required';
      if (!form.category) errs.category = 'Please select a category';
      if (!form.condition) errs.condition = 'Please select condition';
      if (images.length < 2) errs.images = 'Please upload at least 2 photos';
    } else if (s === 2) {
      if (!form.full_name.trim()) errs.full_name = 'Your name is required';
      if (!form.email.trim()) errs.email = 'Email is required';
      if (!form.location.trim()) errs.location = 'Pickup location is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function nextStep() {
    if (validateStep(step)) setStep(s => s + 1);
  }

  function buildFormData() {
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('category', form.category);
    fd.append('condition', form.condition);
    fd.append('description', form.description);
    const hasDims = form.width || form.depth || form.height;
    fd.append('dimensions', hasDims ? `${form.width || '—'} x ${form.depth || '—'} x ${form.height || '—'} cm` : '');
    fd.append('asking_price', form.asking_price || '0');
    fd.append('location', form.location);
    fd.append('collection_window', form.collection_window);
    images.forEach(img => fd.append('images', img));
    return fd;
  }

  async function handleAuthSubmit() {
    setSubmitting(true);
    setErrors({});
    try {
      const fd = buildFormData();
      const data = await api.createListing(fd, token);
      setSuccess(data.id);
      setSubmittedAsGuest(false);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterAndSubmit() {
    if (!form.password || form.password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' });
      return;
    }
    setSubmitting(true);
    setErrors({});
    try {
      const authData = await api.register({
        email: form.email,
        password: form.password,
        full_name: form.full_name,
        city: form.location,
      });
      login(authData.token, authData.user);

      const fd = buildFormData();
      const data = await api.createListing(fd, authData.token);
      setSuccess(data.id);
      setSubmittedAsGuest(false);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGuestSubmit() {
    setSubmitting(true);
    setErrors({});
    try {
      const fd = buildFormData();
      fd.append('full_name', form.full_name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      const data = await api.createGuestListing(fd);
      setSuccess(data.id);
      setSubmittedAsGuest(true);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSuccess(null);
    setSubmittedAsGuest(false);
    setStep(1);
    setForm({
      title: '', category: '', condition: '', description: '',
      width: '', depth: '', height: '', asking_price: '',
      full_name: user?.full_name || '', email: user?.email || '',
      phone: user?.phone || '', location: user?.city || '',
      collection_window: 'Flexible', password: '',
    });
    setImages([]);
  }

  // Success screen
  if (success) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-display text-3xl font-bold text-forest mb-3">Submission Received!</h2>
        <p className="text-forest/60 text-lg mb-2">Your listing ID is <span className="font-bold text-terracotta">#{success}</span></p>
        <p className="text-forest/50 mb-8">We'll review your item and get back to you within 24 hours with our offer.</p>

        {submittedAsGuest ? (
          <div className="space-y-4">
            <div className="bg-cream p-6 rounded-card">
              <h3 className="font-display font-semibold text-forest mb-2">Want to track your submission?</h3>
              <p className="text-forest/60 text-sm mb-4">Create an account to view your submission status, respond to our offer, and manage future listings.</p>
              <Link to={`/auth?mode=signup&email=${encodeURIComponent(form.email)}`} className="btn-primary">
                Create Account
              </Link>
            </div>
            <button onClick={resetForm} className="btn-outline">Submit Another Item</button>
          </div>
        ) : (
          <div className="flex gap-4 justify-center">
            <button onClick={() => navigate('/profile')} className="btn-primary">View My Submissions</button>
            <button onClick={resetForm} className="btn-outline">Submit Another</button>
          </div>
        )}
      </div>
    );
  }

  const stepLabels = ['Item & Photos', 'Your Details', 'Review'];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-forest mb-2">Sell Your Furniture</h1>
      <p className="text-forest/60 mb-8">Tell us about your piece and we'll make you an offer.</p>

      {/* Progress bar — 3 steps */}
      <div className="flex items-center mb-10">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${step >= s ? 'bg-terracotta text-white' : 'bg-cream-dark text-forest/40'}`}>
                {step > s ? '✓' : s}
              </div>
              <span className={`text-xs mt-1.5 font-medium hidden sm:block ${step >= s ? 'text-terracotta' : 'text-forest/30'}`}>
                {stepLabels[s - 1]}
              </span>
            </div>
            {s < 3 && <div className={`flex-1 h-1 mx-3 rounded transition-colors duration-300 self-start mt-4 ${step > s ? 'bg-terracotta' : 'bg-cream-dark'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Item Details + Photos */}
      {step === 1 && (
        <div className="space-y-5">
          <h2 className="font-display text-xl font-semibold text-forest">About Your Piece</h2>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Title *</label>
            <input type="text" value={form.title} onChange={update('title')} className="input-field" placeholder="e.g. Mid-century walnut dining table" />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Category *</label>
              <select value={form.category} onChange={update('category')} className="input-field">
                <option value="">Select...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Condition *</label>
              <select value={form.condition} onChange={update('condition')} className="input-field">
                <option value="">Select...</option>
                {conditions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.condition && <p className="text-red-500 text-sm mt-1">{errors.condition}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Description</label>
            <textarea value={form.description} onChange={update('description')} rows={3} className="input-field" placeholder="Tell us about the piece — materials, age, any marks or damage..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Dimensions <span className="text-forest/40 font-normal">(optional, cm)</span></label>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" value={form.width} onChange={update('width')} className="input-field !px-3" placeholder="W" />
                <input type="number" value={form.depth} onChange={update('depth')} className="input-field !px-3" placeholder="D" />
                <input type="number" value={form.height} onChange={update('height')} className="input-field !px-3" placeholder="H" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-forest/80 mb-1">Hoping for? <span className="text-forest/40 font-normal">(optional)</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-forest/40">R</span>
                <input type="number" value={form.asking_price} onChange={update('asking_price')} className="input-field !pl-8" placeholder="0" />
              </div>
            </div>
          </div>

          {/* Photos inline */}
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-2">Photos *</label>
            <ImageUploader images={images} setImages={setImages} />
            {errors.images && <p className="text-red-500 text-sm mt-1">{errors.images}</p>}
          </div>

          <button onClick={nextStep} className="btn-primary w-full">Continue &rarr;</button>
        </div>
      )}

      {/* Step 2: Your Details */}
      {step === 2 && (
        <div className="space-y-5">
          <h2 className="font-display text-xl font-semibold text-forest">Your Details</h2>
          {user && (
            <div className="bg-green-50 text-green-800 px-4 py-3 rounded-card text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Signed in as {user.full_name}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Full Name *</label>
            <input type="text" value={form.full_name} onChange={update('full_name')} className="input-field" placeholder="Your full name" disabled={!!user} />
            {errors.full_name && <p className="text-red-500 text-sm mt-1">{errors.full_name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Email *</label>
            <input type="email" value={form.email} onChange={update('email')} className="input-field" placeholder="you@example.com" disabled={!!user} />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Phone Number</label>
            <input type="tel" value={form.phone} onChange={update('phone')} className="input-field" placeholder="082 123 4567" />
          </div>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Pickup Location *</label>
            <LocationAutocomplete
              value={form.location}
              onChange={(val) => setField('location', val)}
              placeholder="Start typing a suburb or city..."
              error={errors.location}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-forest/80 mb-1">Preferred Collection Window</label>
            <div className="flex gap-3">
              {windows.map(w => (
                <button key={w} type="button" onClick={() => setForm(prev => ({ ...prev, collection_window: w }))}
                  className={`flex-1 py-3 rounded-card font-medium text-sm border-2 transition-all ${form.collection_window === w ? 'border-terracotta bg-terracotta/5 text-terracotta' : 'border-cream-dark text-forest/60 hover:border-forest/30'}`}>
                  {w}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-outline flex-1">&larr; Back</button>
            <button onClick={() => { if (validateStep(2)) setStep(3); }} className="btn-primary flex-1">Review &rarr;</button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <div className="space-y-5">
          <h2 className="font-display text-xl font-semibold text-forest">Review & Submit</h2>
          <div className="bg-white rounded-card p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-forest/50">Title:</span> <span className="font-medium text-forest">{form.title}</span></div>
              <div><span className="text-forest/50">Category:</span> <span className="font-medium text-forest">{form.category}</span></div>
              <div><span className="text-forest/50">Condition:</span> <span className="font-medium text-forest">{form.condition}</span></div>
              {(form.width || form.depth || form.height) && (
                <div><span className="text-forest/50">Dimensions:</span> <span className="font-medium text-forest">{form.width || '—'} x {form.depth || '—'} x {form.height || '—'} cm</span></div>
              )}
              <div><span className="text-forest/50">Asking Price:</span> <span className="font-medium text-forest">{form.asking_price ? `R${Number(form.asking_price).toLocaleString()}` : 'Not specified'}</span></div>
              <div><span className="text-forest/50">Location:</span> <span className="font-medium text-forest">{form.location}</span></div>
              <div><span className="text-forest/50">Collection:</span> <span className="font-medium text-forest">{form.collection_window}</span></div>
              <div><span className="text-forest/50">Contact:</span> <span className="font-medium text-forest">{form.full_name}</span></div>
            </div>
            {form.description && (
              <div className="text-sm"><span className="text-forest/50">Description:</span><p className="text-forest mt-1">{form.description}</p></div>
            )}
            <div className="grid grid-cols-4 gap-2 mt-3">
              {images.map((img, i) => (
                <div key={i} className="aspect-square rounded-lg overflow-hidden bg-cream-dark">
                  <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {errors.submit && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-card text-sm">{errors.submit}</div>}

          {user ? (
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-outline flex-1">&larr; Back</button>
              <button onClick={handleAuthSubmit} disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Submit for Appraisal'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Option 1: Create account */}
              <div className="bg-white rounded-card p-6 border-2 border-terracotta/20">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full bg-terracotta/10 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-display font-semibold text-forest">Create account & submit</h3>
                  <span className="text-xs bg-terracotta/10 text-terracotta px-2 py-0.5 rounded-full font-semibold">Recommended</span>
                </div>
                <p className="text-forest/50 text-sm mb-4">Track your submission, respond to our offer, and sell more items in the future.</p>
                <div className="mb-3">
                  <label className="block text-sm font-medium text-forest/80 mb-1">Choose a password</label>
                  <input type="password" value={form.password} onChange={update('password')} className="input-field" placeholder="Min 6 characters" />
                  {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                </div>
                <button onClick={handleRegisterAndSubmit} disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                  {submitting ? 'Creating account...' : 'Create Account & Submit'}
                </button>
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-x-0 top-0 flex justify-center -translate-y-1/2">
                  <span className="bg-cream px-3 text-forest/40 text-sm">or</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(2)} className="btn-outline flex-1">&larr; Back</button>
                <button onClick={handleGuestSubmit} disabled={submitting} className="flex-1 border-2 border-cream-dark text-forest/60 px-6 py-3 rounded-card font-semibold hover:bg-cream-dark transition-all duration-200 disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Continue as Guest'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
