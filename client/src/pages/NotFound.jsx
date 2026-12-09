import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50 p-6 text-center">
      <p className="font-display text-8xl font-bold text-brand-600">404</p>
      <h1 className="text-2xl font-bold">This plate is empty</h1>
      <p className="max-w-sm text-ink-500">The page you are looking for doesn't exist or has been moved.</p>
      <div className="flex gap-3">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/menu" className="btn-secondary">Browse menu</Link>
      </div>
    </div>
  );
}
