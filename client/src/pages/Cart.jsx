import { ArrowRight, Sparkles, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import FoodImage from '../components/FoodImage.jsx';
import { PageLoader } from '../components/Loader.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import VegBadge from '../components/VegBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';

export default function Cart() {
  const { items, total, count, loading, busyId, updateQuantity, removeFromCart, clearCart, hasUnavailable } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (isAdmin)
    return (
      <div className="container-app py-12">
        <EmptyState emoji="🧑‍🍳" title="Admins don't have a cart" message="Log in with a student account to place orders." action={<Link to="/admin" className="btn-primary">Go to dashboard</Link>} />
      </div>
    );
  if (loading && !items.length) return <PageLoader />;
  if (!items.length)
    return (
      <div className="container-app py-12">
        <EmptyState
          emoji="🛒"
          title="Your cart is empty"
          message="Add something tasty from the menu, or let AI pick a combo for your budget."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/menu" className="btn-primary">Browse menu</Link>
              <Link to="/recommend" className="btn-secondary"><Sparkles className="h-4 w-4" /> AI combos</Link>
            </div>
          }
        />
      </div>
    );

  return (
    <div className="container-app py-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Your cart</h1>
          <p className="text-sm text-ink-500">{count} item{count === 1 ? '' : 's'}</p>
        </div>
        <button className="btn-ghost text-red-600 hover:bg-red-50" onClick={clearCart}>
          <Trash2 className="h-4 w-4" /> Clear
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ul className="space-y-3 lg:col-span-2">
          {items.map(({ food, quantity }) => {
            const unavailable = food.availability === false;
            return (
              <li key={food._id} className={`card flex gap-4 p-3 sm:p-4 animate-fade-up ${unavailable ? 'opacity-70' : ''}`}>
                <Link to={`/food/${food._id}`} className="shrink-0">
                  <FoodImage src={food.image} alt={food.title} category={food.category} className="h-20 w-20 rounded-xl sm:h-24 sm:w-24" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-bold">
                        <VegBadge isVeg={food.isVeg} /> <span className="truncate">{food.title}</span>
                      </p>
                      <p className="text-sm text-ink-500">{money(food.price)} each</p>
                      {unavailable && <p className="text-xs font-semibold text-red-600">No longer available, please remove</p>}
                    </div>
                    <button className="btn-ghost shrink-0 p-2 text-ink-400 hover:text-red-600" onClick={() => removeFromCart(food._id)} aria-label={`Remove ${food.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <QuantityControl size="sm" value={quantity} busy={busyId === food._id} onChange={(q) => updateQuantity(food._id, q)} />
                    <span className="font-bold">{money(food.price * quantity)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Bill summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-ink-500">Item total</dt><dd>{money(total)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">Packing & service</dt><dd className="text-leaf-700">Free</dd></div>
            <div className="flex justify-between border-t border-dashed border-ink-200 pt-3 text-base font-bold">
              <dt>To pay</dt><dd>{money(total)}</dd>
            </div>
          </dl>
          {hasUnavailable && <p className="mt-3 rounded-lg bg-red-50 p-2 text-xs text-red-700">Remove unavailable items to continue.</p>}
          <button
            className="btn-primary mt-5 w-full py-3"
            disabled={hasUnavailable || total <= 0}
            onClick={() => navigate(isAuthenticated ? '/checkout' : '/login', { state: { from: { pathname: '/checkout' } } })}
          >
            {isAuthenticated ? 'Proceed to checkout' : 'Log in to checkout'} <ArrowRight className="h-4 w-4" />
          </button>
          <Link to="/menu" className="mt-2 block text-center text-sm font-semibold text-brand-700 hover:underline">
            Add more items
          </Link>
        </aside>
      </div>
    </div>
  );
}
