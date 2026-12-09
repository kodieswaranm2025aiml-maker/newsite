import { ArrowRight, Clock, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../api/client.js';
import { foodApi } from '../api/services.js';
import FoodCard from '../components/FoodCard.jsx';
import { GridSkeleton } from '../components/Loader.jsx';
import { CATEGORY_EMOJI } from '../utils/constants.js';

function Section({ title, subtitle, to, children }) {
  return (
    <section className="container-app mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const [feed, setFeed] = useState({ featured: [], popular: [] });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [budget, setBudget] = useState(100);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([foodApi.home(), foodApi.categories()])
      .then(([home, cats]) => {
        setFeed(home);
        setCategories(cats.categories);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-amber-50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="container-app relative grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div className="animate-fade-up">
            <span className="badge bg-white text-brand-700 shadow-sm">
              <Clock className="h-3.5 w-3.5" /> Ready in about 10 minutes
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Skip the queue.
              <br />
              <span className="text-brand-600">Eat between classes.</span>
            </h1>
            <p className="mt-4 max-w-md text-ink-500 sm:text-lg">
              Order from your college canteen, track it live, and pick it up hot. Tight on cash? Let AI build the best
              meal for your budget.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/menu" className="btn-primary px-6 py-3 text-base">
                Order now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/recommend" className="btn-secondary px-6 py-3 text-base">
                <Sparkles className="h-4 w-4 text-brand-600" /> Try AI combos
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-ink-500">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-leaf-600" /> Fresh, hygienic kitchen</span>
              <span className="inline-flex items-center gap-2"><Wallet className="h-4 w-4 text-leaf-600" /> Student-friendly prices</span>
            </div>
          </div>

          <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4 animate-fade-up [animation-delay:120ms]">
            {['🍛', '🌯', '🥞', '🧃'].map((e, i) => (
              <div
                key={e}
                className={`card flex aspect-square items-center justify-center text-6xl sm:text-7xl ${i % 2 ? 'translate-y-6' : ''}`}
              >
                {e}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <Section title="Browse by category">
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-7">
          {(categories.length ? categories : Object.keys(CATEGORY_EMOJI).map((name) => ({ name }))).map((c) => (
            <Link
              key={c.name}
              to={`/menu?category=${encodeURIComponent(c.name)}`}
              className="card flex min-w-[7.5rem] flex-col items-center gap-2 px-3 py-4 text-center transition hover:-translate-y-0.5 hover:border-brand-200"
            >
              <span className="text-3xl">{CATEGORY_EMOJI[c.name]}</span>
              <span className="text-sm font-semibold">{c.name}</span>
              {c.count !== undefined && <span className="text-xs text-ink-400">{c.count} items</span>}
            </Link>
          ))}
        </div>
      </Section>

      {/* AI banner */}
      <section className="container-app mt-14">
        <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-brand-600/40 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-2">
            <div>
              <span className="badge bg-white/10 text-brand-200">
                <Sparkles className="h-3.5 w-3.5" /> AI Budget Recommendation
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">How much do you have today?</h2>
              <p className="mt-2 text-white/70">
                Tell us your budget. We check every combination on the menu and show you the 5 best meals that fit it.
              </p>
            </div>
            <form
              className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10"
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/recommend?budget=${budget}`);
              }}
            >
              <label htmlFor="home-budget" className="text-sm text-white/70">My budget</label>
              <p className="font-display text-4xl font-bold">₹{budget}</p>
              <input
                id="home-budget"
                type="range"
                min={20}
                max={300}
                step={5}
                value={budget}
                onChange={(e) => setBudget(+e.target.value)}
                className="budget-range mt-3 bg-white/20"
              />
              <button className="btn-primary mt-5 w-full py-3">
                Find my combos <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <Section title="Featured today" subtitle="Hand-picked by the canteen team" to="/menu">
        {loading ? (
          <GridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {feed.featured.slice(0, 8).map((f) => <FoodCard key={f._id} food={f} />)}
          </div>
        )}
      </Section>

      <Section title="Most ordered" subtitle="What your campus is eating" to="/menu?sort=popular">
        {loading ? (
          <GridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {feed.popular.slice(0, 8).map((f) => <FoodCard key={f._id} food={f} />)}
          </div>
        )}
      </Section>
    </div>
  );
}
