import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderApi } from '../api/services.js';
import { PageLoader } from '../components/Loader.jsx';
import { money } from '../utils/format.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderApi.get(id).then((r) => setOrder(r.order)).catch(() => setOrder(false));
  }, [id]);

  if (order === null) return <PageLoader />;

  return (
    <div className="container-app flex min-h-[70vh] items-center justify-center py-10">
      <div className="card w-full max-w-md p-8 text-center animate-fade-up">
        <CheckCircle2 className="mx-auto h-16 w-16 text-leaf-600" />
        <h1 className="mt-4 font-display text-3xl font-bold">Order placed!</h1>
        <p className="mt-2 text-ink-500">The canteen has received your order and will accept it shortly.</p>
        {order && (
          <div className="mt-6 rounded-2xl bg-ink-50 p-4 text-left text-sm">
            <div className="flex justify-between"><span className="text-ink-500">Order no.</span><span className="font-bold">{order.orderNumber}</span></div>
            <div className="mt-1 flex justify-between"><span className="text-ink-500">Items</span><span>{order.items.reduce((s, i) => s + i.quantity, 0)}</span></div>
            <div className="mt-1 flex justify-between"><span className="text-ink-500">{order.fulfillment === 'pickup' ? 'Pickup' : 'Deliver to'}</span><span>{order.fulfillment === 'pickup' ? 'Canteen counter' : order.deliveryLocation}</span></div>
            <div className="mt-1 flex justify-between"><span className="text-ink-500">Total</span><span className="font-bold">{money(order.totalPrice)}</span></div>
          </div>
        )}
        <div className="mt-6 grid gap-2">
          <Link to={`/orders/${id}`} className="btn-primary py-3">Track my order</Link>
          <Link to="/menu" className="btn-secondary">Order something else</Link>
        </div>
      </div>
    </div>
  );
}
