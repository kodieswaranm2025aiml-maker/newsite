import { CheckCircle2, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderApi } from '../api/services.js';
import { PageLoader } from '../components/Loader.jsx';
import { dateTime, money } from '../utils/format.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderApi.get(id).then((r) => setOrder(r.order)).catch(() => setOrder(false));
  }, [id]);

  if (order === null) return <PageLoader />;
  if (!order) return <div className="container-app py-16 text-center"><h1 className="text-2xl font-bold">We couldn't find this order</h1><Link to="/orders" className="btn-primary mt-5">My orders</Link></div>;

  const isCash = order.paymentMethod === 'cash';
  const paid = order.paymentStatus === 'paid';

  return (
    <div className="container-app py-8">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-leaf-600" />
          <h1 className="mt-3 font-display text-3xl font-bold">{isCash ? 'Order placed successfully!' : paid ? 'Payment completed!' : 'Order received'}</h1>
          <p className="mt-2 text-ink-500">{isCash ? 'Your food order has been sent to the canteen.' : paid ? 'Your demo payment has been recorded.' : 'Your payment is awaiting confirmation.'}</p>
        </div>

        <section className="card mt-7 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-ink-50 p-5">
            <div><p className="text-xs uppercase tracking-wide text-ink-500">Order bill</p><p className="mt-1 text-lg font-bold">{order.orderNumber}</p></div>
            <button type="button" onClick={() => window.print()} className="btn-secondary btn-sm print:hidden"><Printer className="h-4 w-4" /> Print bill</button>
          </div>
          <div className="p-5 sm:p-6">
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div><p className="text-ink-500">Order date</p><p className="font-semibold">{dateTime(order.createdAt)}</p></div>
              <div><p className="text-ink-500">Order status</p><p className="font-semibold">{order.status}</p></div>
              <div><p className="text-ink-500">Order type</p><p className="font-semibold">{order.fulfillment === 'pickup' ? 'Pickup at counter' : 'Campus delivery'}</p></div>
              <div><p className="text-ink-500">Payment method</p><p className="font-semibold">{isCash ? 'Cash at counter' : order.paymentMethod.toUpperCase()}</p></div>
              {order.fulfillment === 'delivery' && <div className="sm:col-span-2"><p className="text-ink-500">Delivery location</p><p className="font-semibold">{order.deliveryLocation}</p></div>}
            </div>

            <div className="my-5 border-y border-dashed border-ink-200 py-4">
              <div className="mb-3 flex justify-between text-xs font-bold uppercase tracking-wide text-ink-500"><span>Item</span><span>Amount</span></div>
              <div className="space-y-3">
                {order.items.map((item, index) => <div key={`${item.food}-${index}`} className="flex justify-between gap-4 text-sm"><span>{item.title} <span className="text-ink-500">× {item.quantity}</span><span className="mt-0.5 block text-xs text-ink-500">{money(item.price)} each</span></span><span className="font-semibold">{money(item.price * item.quantity)}</span></div>)}
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold"><span>Total amount</span><span>{money(order.totalPrice)}</span></div>
            <div className={`mt-4 rounded-xl p-4 text-sm ${paid ? 'bg-leaf-50 text-leaf-800' : 'bg-amber-50 text-amber-900'}`}>
              <p className="font-bold">Payment status: {paid ? 'Paid' : 'Pending'}</p>
              <p className="mt-1">{paid ? 'Payment has been recorded for this order.' : isCash ? 'Please pay the exact amount at the canteen counter when you collect your order.' : 'Online payment has not yet been verified. Do not treat this order as paid.'}</p>
            </div>
            {order.note && <p className="mt-4 text-sm text-ink-500"><strong>Kitchen note:</strong> {order.note}</p>}
          </div>
        </section>

        <div className="mt-5 grid gap-2 sm:grid-cols-2 print:hidden">
          <Link to={`/orders/${id}`} className="btn-primary py-3">Track my order</Link>
          <Link to="/menu" className="btn-secondary py-3">Order something else</Link>
        </div>
      </div>
    </div>
  );
}
