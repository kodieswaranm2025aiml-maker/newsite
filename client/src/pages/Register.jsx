import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { Spinner } from '../components/Loader.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthShell } from './Login.jsx';

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address';
  if (f.phone && !/^[0-9+\-\s]{7,15}$/.test(f.phone)) e.phone = 'Enter a valid phone number';
  if (f.password.length < 6 || !/\d/.test(f.password)) e.password = 'At least 6 characters with one number';
  if (f.password !== f.confirm) e.confirm = 'Passwords do not match';
  return e;
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const { confirm, ...body } = form;
      const user = await register({ ...body, email: body.email.trim() });
      toast.success(`Welcome, ${user.name.split(' ')[0]}! 🎉`);
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, props = {}) => (
    <div>
      <label htmlFor={key} className="label">{label}</label>
      <input id={key} className={`input ${errors[key] ? 'input-error' : ''}`} value={form[key]} onChange={set(key)} {...props} />
      {errors[key] && <p className="field-error">{errors[key]}</p>}
    </div>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="Order ahead and never wait in the canteen queue again"
      footer={
        <>
          Already registered? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Your name' })}
        {field('email', 'College email', { type: 'email', autoComplete: 'email', placeholder: 'you@college.edu' })}
        {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel', placeholder: '98765 43210' })}
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" autoComplete="new-password" className={errors.password ? 'input-error' : ''} value={form.password} onChange={set('password')} />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <div>
          <label htmlFor="confirm" className="label">Confirm password</label>
          <PasswordInput id="confirm" autoComplete="new-password" className={errors.confirm ? 'input-error' : ''} value={form.confirm} onChange={set('confirm')} />
          {errors.confirm && <p className="field-error">{errors.confirm}</p>}
        </div>
        <button className="btn-primary w-full py-3" disabled={loading}>
          {loading && <Spinner className="h-4 w-4" />} Create account
        </button>
      </form>
    </AuthShell>
  );
}
