import { KeyRound, Package, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { authApi, orderApi } from '../api/services.js';
import { Spinner } from '../components/Loader.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { dateOnly, dateTime, money } from '../utils/format.js';

export default function Profile() {
  const { user, setUser, saveSession } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, email: user.email, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    orderApi.mine({ limit: 5 }).then((r) => setOrders(r.orders)).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (profile.name.trim().length < 2) return toast.error('Enter your full name');
    setSaving(true);
    try {
      const res = await authApi.updateProfile(profile);
      setUser(res.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 6 || !/\d/.test(pw.newPassword)) return toast.error('New password needs 6+ characters and a number');
    if (pw.newPassword !== pw.confirm) return toast.error('Passwords do not match');
    setChanging(true);
    try {
      saveSession(await authApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }));
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setChanging(false);
    }
  };

  return (
    <div className="container-app py-8">
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-2xl font-bold text-white">{user.name[0]?.toUpperCase()}</span>
        <div>
          <h1 className="font-display text-3xl font-bold">{user.name}</h1>
          <p className="text-sm text-ink-500">Member since {dateOnly(user.createdAt)}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold"><UserRound className="h-4 w-4" /> Edit profile</h2>
          <div><label className="label" htmlFor="p-name">Name</label><input id="p-name" className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="p-email">Email</label><input id="p-email" type="email" className="input" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="p-phone">Phone</label><input id="p-phone" className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
          <button className="btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />} Save changes</button>
        </form>

        <form onSubmit={changePassword} className="card space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold"><KeyRound className="h-4 w-4" /> Change password</h2>
          <div><label className="label" htmlFor="cp">Current password</label><PasswordInput id="cp" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div><label className="label" htmlFor="np">New password</label><PasswordInput id="np" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
          <div><label className="label" htmlFor="np2">Confirm new password</label><PasswordInput id="np2" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
          <button className="btn-primary" disabled={changing}>{changing && <Spinner className="h-4 w-4" />} Update password</button>
        </form>
      </div>

      <section className="card mt-6 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold"><Package className="h-4 w-4" /> Recent orders</h2>
          <Link to="/orders" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-ink-500">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {orders.map((o) => (
              <li key={o._id}>
                <Link to={`/orders/${o._id}`} className="flex items-center justify-between gap-3 py-3 hover:text-brand-700">
                  <span><span className="font-semibold">{o.orderNumber}</span><span className="block text-xs text-ink-500">{dateTime(o.createdAt)}</span></span>
                  <span className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="font-semibold">{money(o.totalPrice)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
