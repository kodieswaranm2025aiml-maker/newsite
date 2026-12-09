import { ChevronRight, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { orderApi } from '../api/services.js';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/Loader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useCart } from '../context/CartContext.jsx';
import { dateTime, money } from '../utils/format.js';

const TABS = [
  { key: '', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'past', label: 'Past' },
];

export default function Orders() {
  const [tab, setTab] = useState('');
  const [orders, setOrders] = useState(null);
  const [busy, setBusy] = useState(null);
  const { setServerCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setOrders(null);
    orderApi
      .mine({ status: tab || undefined, limit: 50 })
      .then((r) => setOrders(r.orders))
      .catch((err) => {
        toast.error(getErrorMessage(err));
        setOrders([]);
      });
  }, [tab]);

  const reorder = async (id) => {
    setBusy(id);
    try {
      const res = await orderApi.reorder(id);
      setServerCart(res.cart);
      toast.success(res.message);
      navigate('/cart');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="container-app py-8">
      <h1 className="font-display text-3xl font-bold">My orders</h1>
      <div className="mt-4 flex gap-2">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'chip-on' : 'chip-off'} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {orders === null ? (
          <PageLoader />
        ) : orders.length === 0 ? (
          <EmptyState emoji="🧾" title="No orders yet" message="Your orders will show up here." action={<Link to="/menu" className="btn-primary">Order now</Link>} />
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o._id} className="card p-4 sm:p-5 animate-fade-up">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold">{o.orderNumber}</p>
                    <p className="text-xs text-ink-500">{dateTime(o.createdAt)} · {o.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <p className="mt-3 line-clamp-2 text-sm text-ink-700">
                  {o.items.map((i) => `${i.title} × ${i.quantity}`).join(', ')}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-lg font-bold">{money(o.totalPrice)}</span>
                  <div className="flex gap-2">
                    <button className="btn-secondary btn-sm" onClick={() => reorder(o._id)} disabled={busy === o._id}>
                      <RotateCcw className="h-3.5 w-3.5" /> Reorder
                    </button>
                    <Link to={`/orders/${o._id}`} className="btn-primary btn-sm">
                      {['Completed', 'Rejected', 'Cancelled'].includes(o.status) ? 'Details' : 'Track'} <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
