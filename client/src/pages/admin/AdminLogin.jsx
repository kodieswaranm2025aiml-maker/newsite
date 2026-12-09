import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../api/client.js';
import { Spinner } from '../../components/Loader.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLogin() {
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email.trim(), form.password, 'admin');
      toast.success('Welcome to the admin panel');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 p-4">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 text-center text-white">
          <ShieldCheck className="mx-auto h-12 w-12 text-brand-400" />
          <h1 className="mt-3 font-display text-3xl font-bold">Canteen Admin</h1>
          <p className="text-sm text-white/60">Manage menu, orders and sales</p>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8" noValidate>
          {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</div>}
          <div>
            <label htmlFor="a-email" className="label">Admin email</label>
            <input id="a-email" type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label htmlFor="a-pw" className="label">Password</label>
            <PasswordInput id="a-pw" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>{loading && <Spinner className="h-4 w-4" />} Log in</button>
          <p className="rounded-xl bg-ink-50 px-3 py-2 text-center text-xs text-ink-500">Demo: admin@canteen.com / Admin@123</p>
          <Link to="/" className="block text-center text-sm font-semibold text-brand-700 hover:underline">Back to store</Link>
        </form>
      </div>
    </div>
  );
}
