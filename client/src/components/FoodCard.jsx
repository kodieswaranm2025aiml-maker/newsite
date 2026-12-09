import { Flame, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../utils/format.js';
import FoodImage from './FoodImage.jsx';
import QuantityControl from './QuantityControl.jsx';
import VegBadge from './VegBadge.jsx';

export default function FoodCard({ food }) {
  const { addToCart, updateQuantity, quantityOf, busyId } = useCart();
  const qty = quantityOf(food._id);
  const unavailable = !food.availability;

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift animate-fade-up">
      <Link to={`/food/${food._id}`} className="relative block aspect-[4/3] overflow-hidden">
        <FoodImage
          src={food.image}
          alt={food.title}
          category={food.category}
          className={`h-full w-full transition duration-300 group-hover:scale-105 ${unavailable ? 'grayscale' : ''}`}
        />
        {unavailable && (
          <span className="absolute inset-0 flex items-center justify-center bg-ink-900/40">
            <span className="badge bg-white text-ink-900">Sold out</span>
          </span>
        )}
        {food.orderCount > 60 && !unavailable && (
          <span className="badge absolute left-2 top-2 bg-white/95 text-brand-700 shadow-sm">
            <Flame className="h-3 w-3" /> Popular
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <div className="flex items-start gap-2">
          <VegBadge isVeg={food.isVeg} className="mt-0.5" />
          <Link to={`/food/${food._id}`} className="line-clamp-2 text-sm font-bold leading-snug hover:text-brand-700 sm:text-base">
            {food.title}
          </Link>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-500">
          <span className="inline-flex items-center gap-0.5">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {food.rating?.toFixed(1)}
          </span>
          <span>·</span>
          <span className="truncate">{food.category}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-base font-bold sm:text-lg">{money(food.price)}</span>
          {unavailable ? (
            <span className="text-xs font-semibold text-red-600">Unavailable</span>
          ) : qty > 0 ? (
            <QuantityControl size="sm" value={qty} busy={busyId === food._id} onChange={(q) => updateQuantity(food._id, q)} />
          ) : (
            <button
              className="btn-primary btn-sm"
              onClick={() => addToCart(food)}
              disabled={busyId === food._id}
              aria-label={`Add ${food.title} to cart`}
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
