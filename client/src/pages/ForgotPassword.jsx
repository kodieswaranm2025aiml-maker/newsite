import { MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { authApi } from '../api/services.js';
import { Spinner } from '../components/Loader.jsx';
import { AuthShell } from './Login.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address');
    setError('');
    setLoading(true);
    try {
      setResult(await authApi.forgotPassword(email.trim()));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot password?"
      subtitle="We'll send you a link to reset it"
      footer={<Link to="/login" className="font-semibold text-brand-700 hover:underline">Back to login</Link>}
    >
      {result ? (
        <div className="space-y-4 text-center">
          <MailCheck className="mx-auto h-12 w-12 text-leaf-600" />
          <p className="text-sm text-ink-700">{result.message}</p>
          {result.devResetUrl && (
            <div className="rounded-xl bg-amber-50 p-3 text-left text-xs text-amber-900">
              <p className="font-semibold">Development mode (no email server set up)</p>
              <Link to={new URL(result.devResetUrl).pathname} className="mt-1 block break-all font-semibold text-brand-700 underline">
                Open reset link
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="label">Registered email</label>
            <input
              id="email"
              type="email"
              className={`input ${error ? 'input-error' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
            />
            {error && <p className="field-error">{error}</p>}
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>
            {loading && <Spinner className="h-4 w-4" />} Send reset link
          </button>
        </form>
      )}
    </AuthShell>
  );
}
