import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="font-display text-8xl font-bold text-cream-dark mb-4">404</div>
        <h1 className="font-display text-2xl font-bold text-forest mb-2">Page Not Found</h1>
        <p className="text-forest/50 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-primary">Go Home</Link>
      </div>
    </div>
  );
}
