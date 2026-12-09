import { ArrowLeft, Clock, Dumbbell, Flame, Leaf, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { foodApi } from '../api/services.js';
import EmptyState from '../components/EmptyState.jsx';
import FoodCard from '../components/FoodCard.jsx';
import FoodImage from '../components/FoodImage.jsx';
import { PageLoader } from '../components/Loader.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import VegBadge from '../components/VegBadge.jsx';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';

export default function FoodDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, quantityOf, updateQuantity, busyId } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setData(null);
    setError('');
    setQty(1);
    foodApi.get(id).then(setData).catch((err) => setError(getErrorMessage(err, 'Food not found')));
  }, [id]);

  if (error)
    return (
      <div className="container-app py-12">
        <EmptyState emoji="🍽️" title="Food not found" message={error} action={<Link to="/menu" className="btn-primary">Back to menu</Link>} />
      </div>
    );
  if (!data) return <PageLoader />;

  const { food, related } = data;
  const inCart = quantityOf(food._id);
  const facts = [
    { icon: Star, label: 'Rating', value: food.rating?.toFixed(1) },
    { icon: Clock, label: 'Ready in', value: `${food.prepTime} min` },
    { icon: Dumbbell, label: 'Protein', value: `${food.protein} g` },
    { icon: Flame, label: 'Calories', value: `${food.calories} kcal` },
  ];

  return (
    <div className="container-app py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost -ml-3 mb-4">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="card overflow-hidden">
          <FoodImage src={food.image} alt={food.title} category={food.category} className={`aspect-[4/3] w-full ${food.availability ? '' : 'grayscale'}`} />
        </div>

        <div className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-ink-100 text-ink-700">{food.category}</span>
            {food.isHealthy && (
              <span className="badge bg-leaf-50 text-leaf-700"><Leaf className="h-3 w-3" /> Healthy</span>
            )}
            {food.availability ? (
              <span className="badge bg-leaf-50 text-leaf-700">● Available</span>
            ) : (
              <span className="badge bg-red-50 text-red-700">● Sold out</span>
            )}
          </div>
          <h1 className="mt-3 flex items-start gap-3 font-display text-3xl font-bold sm:text-4xl">
            <VegBadge isVeg={food.isVeg} className="mt-2.5" /> {food.title}
          </h1>
          <p className="mt-3 text-ink-500">{food.description}</p>
          <p className="mt-5 text-3xl font-bold">{money(food.price)}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl bg-white p-3 ring-1 ring-ink-100">
                <Icon className="h-4 w-4 text-brand-600" />
                <p className="mt-1 text-xs text-ink-500">{label}</p>
                <p className="text-sm font-bold">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {!food.availability ? (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                Currently unavailable. Please check back later.
              </p>
            ) : inCart > 0 ? (
              <>
                <QuantityControl value={inCart} busy={busyId === food._id} onChange={(q) => updateQuantity(food._id, q)} />
                <Link to="/cart" className="btn-primary px-6">
                  <ShoppingBag className="h-4 w-4" /> Go to cart
                </Link>
              </>
            ) : (
              <>
                <QuantityControl value={qty} onChange={(q) => setQty(Math.max(1, q))} />
                <button className="btn-primary px-6" onClick={() => addToCart(food, qty)} disabled={busyId === food._id}>
                  <ShoppingBag className="h-4 w-4" /> Add to cart · {money(food.price * qty)}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-2xl font-bold">More from {food.category}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {related.map((f) => <FoodCard key={f._id} food={f} />)}
          </div>
        </section>
      )}
    </div>
  );
}
