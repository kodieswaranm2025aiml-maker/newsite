import { ArrowLeft, RefreshCw, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { orderApi } from '../api/services.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FoodImage from '../components/FoodImage.jsx';
import { PageLoader } from '../components/Loader.jsx';
import OrderTracker from '../components/OrderTracker.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useCart } from '../context/CartContext.jsx';
import { dateTime, money } from '../utils/format.js';

const FINAL = ['Completed', 'Rejected', 'Cancelled'];

export default function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setServerCart } = useCart();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => orderApi.get(id).then((r) => setOrder(r.order)).catch((err) => setError(getErrorMessage(err))),
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Auto-refresh every 15 seconds while the order is in progress
  useEffect(() => {
    if (!order || FINAL.includes(order.status)) return undefined;
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [order, load]);

  if (error) return <div className="container-app py-12"><EmptyState emoji="🧾" title="Order not found" message={error} action={<Link to="/orders" className="btn-primary">My orders</Link>} /></div>;
  if (!order) return <PageLoader />;

  const cancel = async () => {
    setBusy(true);
    try {
      setOrder((await orderApi.cancel(id)).order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };

  const reorder = async () => {
    try {
      const res = await orderApi.reorder(id);
      setServerCart(res.cart);
      toast.success(res.message);
      navigate('/cart');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="container-app py-8">
      <Link to="/orders" className="btn-ghost -ml-3 mb-4"><ArrowLeft className="h-4 w-4" /> My orders</Link>

      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">{order.orderNumber}</h1>
            <p className="text-sm text-ink-500">Placed {dateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            {!FINAL.includes(order.status) && (
              <button className="btn-ghost p-2" onClick={load} aria-label="Refresh status"><RefreshCw className="h-4 w-4" /></button>
            )}
          </div>
        </div>
        <div className="mt-8">
          <OrderTracker order={order} />
        </div>
        {order.status === 'Ready' && (
          <p className="mt-6 rounded-xl bg-leaf-50 p-4 text-sm font-semibold text-leaf-700">
            {order.fulfillment === 'pickup' ? 'Your food is ready! Show the order number at the counter.' : 'Your food is on its way.'}
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-4 font-bold">Items</h2>
          <ul className="divide-y divide-ink-100">
            {order.items.map((i) => (
              <li key={i.food} className="flex items-center gap-3 py-3">
                <FoodImage src={i.image} alt={i.title} category={i.category} className="h-12 w-12 shrink-0 rounded-lg" />
                <span className="flex-1 text-sm"><span className="font-semibold">{i.title}</span><span className="block text-ink-500">{money(i.price)} × {i.quantity}</span></span>
                <span className="font-semibold">{money(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>
        <aside className="card h-fit space-y-2 p-5 text-sm">
          <div className="flex justify-between"><span className="text-ink-500">Mode</span><span className="font-semibold capitalize">{order.fulfillment}</span></div>
          {order.deliveryLocation && <div className="flex justify-between gap-4"><span className="text-ink-500">Location</span><span className="text-right">{order.deliveryLocation}</span></div>}
          <div className="flex justify-between"><span className="text-ink-500">Payment</span><span className="uppercase">{order.paymentMethod} · {order.paymentStatus}</span></div>
          {order.note && <div><span className="text-ink-500">Note:</span> {order.note}</div>}
          <div className="flex justify-between border-t border-dashed border-ink-200 pt-3 text-base font-bold"><span>Total</span><span>{money(order.totalPrice)}</span></div>
          <div className="grid gap-2 pt-3">
            <button className="btn-secondary" onClick={reorder}><RotateCcw className="h-4 w-4" /> Reorder</button>
            {order.status === 'Placed' && (
              <button className="btn-ghost text-red-600 hover:bg-red-50" onClick={() => setConfirm(true)}>Cancel order</button>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog open={confirm} title="Cancel this order?" message="You can only cancel before the canteen accepts it." confirmLabel="Yes, cancel" danger loading={busy} onConfirm={cancel} onClose={() => setConfirm(false)} />
    </div>
  );
}
