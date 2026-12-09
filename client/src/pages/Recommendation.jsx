import { Dumbbell, Flame, ShoppingBag, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { recommendApi } from '../api/services.js';
import EmptyState from '../components/EmptyState.jsx';
import FoodImage from '../components/FoodImage.jsx';
import { Spinner } from '../components/Loader.jsx';
import VegBadge from '../components/VegBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PREFERENCES } from '../utils/constants.js';
import { money } from '../utils/format.js';

const QUICK = [50, 100, 150, 200];

function ComboCard({ combo, onAdd, adding, canAdd }) {
  const best = combo.rank === 1;
  return (
    <article className={`card flex flex-col overflow-hidden animate-fade-up ${best ? 'ring-2 ring-brand-500' : ''}`}>
      <div className={`flex items-center justify-between px-5 py-3 ${best ? 'bg-brand-600 text-white' : 'bg-ink-50'}`}>
        <span className="inline-flex items-center gap-2 text-sm font-bold">
          {best ? <Trophy className="h-4 w-4" /> : `#${combo.rank}`} {best ? 'Best match' : 'Combo'}
        </span>
        <span className={`text-xs font-semibold ${best ? 'text-white/90' : 'text-ink-500'}`}>Match score {combo.score}</span>
      </div>

      <div className="grid grid-cols-3 gap-1 p-1">
        {combo.items.slice(0, 3).map((f) => (
          <FoodImage key={f._id} src={f.image} alt={f.title} category={f.category} className="aspect-square w-full rounded-lg" />
        ))}
      </div>

      <ul className="flex-1 space-y-2 px-5 py-4">
        {combo.items.map((f) => (
          <li key={f._id} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2"><VegBadge isVeg={f.isVeg} /><span className="truncate">{f.title}</span></span>
            <span className="font-semibold">{money(f.price)}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-1.5 px-5">
        {combo.tags.map((t) => <span key={t} className="badge bg-leaf-50 text-leaf-700">{t}</span>)}
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-ink-100 px-5 py-3 text-xs text-ink-500">
        <span className="inline-flex items-center gap-1"><Dumbbell className="h-3.5 w-3.5" /> {combo.totalProtein} g protein</span>
        <span className="inline-flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> {combo.totalCalories} kcal</span>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink-100 px-5 py-4">
        <div>
          <p className="text-xl font-bold">{money(combo.total)}</p>
          <p className="text-xs text-ink-500">{combo.savings > 0 ? `${money(combo.savings)} left over` : 'Exact budget'}</p>
        </div>
        {canAdd && (
          <button className="btn-primary" onClick={() => onAdd(combo)} disabled={adding}>
            {adding ? <Spinner className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />} Add combo
          </button>
        )}
      </div>
    </article>
  );
}

export default function Recommendation() {
  const [params, setParams] = useSearchParams();
  const [budget, setBudget] = useState(Number(params.get('budget')) || 100);
  const [preference, setPreference] = useState(params.get('pref') || 'any');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(null);
  const { addManyToCart } = useCart();
  const { isAdmin } = useAuth();

  const run = async (b = budget, p = preference) => {
    setLoading(true);
    setError('');
    setParams({ budget: b, pref: p }, { replace: true });
    try {
      setResult(await recommendApi.get(b, p));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get('budget')) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addCombo = async (combo) => {
    setAdding(combo.rank);
    try {
      await addManyToCart(combo.items.map((food) => ({ food, quantity: 1 })));
    } finally {
      setAdding(null);
    }
  };

  return (
    <div className="container-app py-8">
      <div className="text-center">
        <span className="badge bg-brand-50 text-brand-700"><Sparkles className="h-3.5 w-3.5" /> AI Budget Recommendation</span>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-5xl">The best meal for your money</h1>
        <p className="mx-auto mt-2 max-w-xl text-ink-500">
          Set your budget and food preference. We test every combination on today's menu and rank the 5 best.
        </p>
      </div>

      <form
        className="card mx-auto mt-8 max-w-3xl p-5 sm:p-7"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <label htmlFor="budget" className="text-sm font-medium text-ink-500">My budget</label>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold">₹</span>
              <input
                id="budget-number"
                type="number"
                min={10}
                max={1000}
                value={budget}
                onChange={(e) => setBudget(Math.max(0, Math.min(1000, Number(e.target.value))))}
                className="w-32 border-b-2 border-transparent bg-transparent font-display text-5xl font-bold outline-none focus:border-brand-500"
                aria-label="Budget amount"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK.map((q) => (
              <button type="button" key={q} className={budget === q ? 'chip-on' : 'chip-off'} onClick={() => setBudget(q)}>₹{q}</button>
            ))}
          </div>
        </div>
        <input id="budget" type="range" min={20} max={500} step={5} value={budget} onChange={(e) => setBudget(+e.target.value)} className="budget-range mt-5" />
        <div className="mt-1 flex justify-between text-xs text-ink-400"><span>₹20</span><span>₹500</span></div>

        <p className="mt-6 text-sm font-medium text-ink-700">Preference</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PREFERENCES.map((p) => (
            <button
              type="button"
              key={p.key}
              onClick={() => setPreference(p.key)}
              className={`rounded-xl border-2 px-3 py-3 text-sm font-semibold transition ${
                preference === p.key ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-ink-100 hover:border-ink-200'
              }`}
            >
              <span className="mr-1">{p.emoji}</span> {p.label}
            </button>
          ))}
        </div>

        <button className="btn-primary mt-6 w-full py-3 text-base" disabled={loading || budget < 10}>
          {loading ? <Spinner className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />} Recommend combos
        </button>
      </form>

      <div className="mt-10">
        {error && <EmptyState emoji="⚠️" title="Couldn't get recommendations" message={error} />}
        {loading && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-96" />)}
          </div>
        )}
        {!loading && result && (
          result.combos.length === 0 ? (
            <EmptyState emoji="🪙" title="Nothing fits this budget yet" message={result.message} />
          ) : (
            <>
              <p className="mb-4 text-sm text-ink-500">
                {result.message} · checked {result.meta.combinationsEvaluated.toLocaleString('en-IN')} combinations from {result.meta.eligibleFoods} available items
              </p>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {result.combos.map((c) => (
                  <ComboCard key={c.rank} combo={c} onAdd={addCombo} adding={adding === c.rank} canAdd={!isAdmin} />
                ))}
              </div>
              <p className="mt-6 text-center text-sm text-ink-500">
                Want to build your own? <Link to="/menu" className="font-semibold text-brand-700 hover:underline">Browse the full menu</Link>
              </p>
            </>
          )
        )}
      </div>
    </div>
  );
}
