import { Bike, CreditCard, Store } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { orderApi } from '../api/services.js';
import FoodImage from '../components/FoodImage.jsx';
import { Spinner } from '../components/Loader.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PAYMENT_METHODS } from '../utils/constants.js';
import { money } from '../utils/format.js';

export default function Checkout() {
  const { items, total, refresh, setServerCart, hasUnavailable, loading: cartLoading } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fulfillment: 'pickup', deliveryLocation: '', paymentMethod: 'cash', note: '' });
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  if (!cartLoading && !items.length && !placing) return <Navigate to="/cart" replace />;

  const placeOrder = async (e) => {
    e.preventDefault();
    if (form.fulfillment === 'delivery' && form.deliveryLocation.trim().length < 3) {
      return setError('Tell us where to deliver (e.g. Block A, Room 204)');
    }
    setError('');
    setPlacing(true);
    try {
      const { order } = await orderApi.place(form);
      setServerCart({ items: [] });
      toast.success('Order created successfully');
      navigate(
        order.paymentMethod === 'cash'
          ? `/order-confirmation/${order._id}`
          : `/payment/${order._id}`,
        { replace: true }
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
      refresh();
      setPlacing(false);
    }
  };

  const Option = ({ name, value, icon: Icon, title, hint }) => (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
        form[name] === value ? 'border-brand-600 bg-brand-50' : 'border-ink-100 bg-white hover:border-ink-200'
      }`}
    >
      <input type="radio" name={name} value={value} checked={form[name] === value} onChange={() => setForm({ ...form, [name]: value })} className="sr-only" />
      {Icon && <Icon className="mt-0.5 h-5 w-5 text-brand-600" />}
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        {hint && <span className="block text-xs text-ink-500">{hint}</span>}
      </span>
    </label>
  );

  return (
    <div className="container-app py-8">
      <h1 className="mb-6 font-display text-3xl font-bold">Checkout</h1>
      <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-5">
            <h2 className="mb-4 font-bold">1. How do you want it?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Option name="fulfillment" value="pickup" icon={Store} title="Pickup at counter" hint="Ready in about 10–15 minutes" />
              <Option name="fulfillment" value="delivery" icon={Bike} title="Deliver on campus" hint="Classroom, lab, library or hostel" />
            </div>
            {form.fulfillment === 'delivery' && (
              <div className="mt-4">
                <label htmlFor="loc" className="label">Delivery location</label>
                <input
                  id="loc"
                  className={`input ${error ? 'input-error' : ''}`}
                  placeholder="Block A, Room 204"
                  value={form.deliveryLocation}
                  onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
                />
                {error && <p className="field-error">{error}</p>}
              </div>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-bold"><CreditCard className="h-4 w-4" /> 2. Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {PAYMENT_METHODS.map((p) => (
                <Option
                  key={p.key}
                  name="paymentMethod"
                  value={p.key}
                  title={p.label}
                  hint={p.key === 'cash' ? 'Pay when you collect' : p.key === 'upi' ? 'UPI QR demo screen' : 'Card form demo screen'}
                />
              ))}
            </div>
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              UPI and card checkout currently run in demo mode only. No real payment is collected. A live payment gateway must be configured before accepting real payments.
            </p>
          </section>

          <section className="card p-5">
            <label htmlFor="note" className="mb-2 block font-bold">3. Note for the kitchen (optional)</label>
            <textarea
              id="note"
              rows={2}
              maxLength={200}
              className="input"
              placeholder="Less spicy, no onion..."
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </section>
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>
          <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
            {items.map(({ food, quantity }) => (
              <li key={food._id} className="flex items-center gap-3 text-sm">
                <FoodImage src={food.image} alt={food.title} category={food.category} className="h-11 w-11 shrink-0 rounded-lg" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{food.title}</span>
                  <span className="text-ink-500">× {quantity}</span>
                </span>
                <span className="font-semibold">{money(food.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-dashed border-ink-200 pt-4 text-lg font-bold">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          <button className="btn-primary mt-5 w-full py-3" disabled={placing || hasUnavailable || cartLoading || !items.length}>
            {placing && <Spinner className="h-4 w-4" />} Continue · {money(total)}
          </button>
          <Link to="/cart" className="mt-2 block text-center text-sm font-semibold text-brand-700 hover:underline">Edit cart</Link>
        </aside>
      </form>
    </div>
  );
}
