import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';
import { foodApi } from '../api/services.js';
import EmptyState from '../components/EmptyState.jsx';
import FoodCard from '../components/FoodCard.jsx';
import { GridSkeleton } from '../components/Loader.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { CATEGORIES, CATEGORY_EMOJI } from '../utils/constants.js';

const SORTS = [
  { key: 'popular', label: 'Most popular' },
  { key: 'price_asc', label: 'Price: low to high' },
  { key: 'price_desc', label: 'Price: high to low' },
  { key: 'rating', label: 'Top rated' },
  { key: 'name', label: 'Name A–Z' },
];

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'popular';
  const veg = params.get('veg') || '';
  const available = params.get('available') === 'true';
  const [search, setSearch] = useState(params.get('q') || '');
  const debounced = useDebounce(search);

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === 'All' || value === false || value == null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    update('q', debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    foodApi
      .list({ category, sort, search: params.get('q') || undefined, veg: veg || undefined, available: available || undefined, limit: 200 })
      .then((res) => !cancelled && setFoods(res.foods))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category, sort, veg, available, params]);

  const activeFilters = (category !== 'All') + !!veg + available + !!params.get('q');

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Today's menu</h1>
        <p className="mt-1 text-ink-500">Fresh from the canteen kitchen</p>
      </div>

      {/* Search + sort */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            className="input pl-10"
            placeholder="Search dosa, biryani, juice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search food"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <select className="input appearance-none pl-10" value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort">
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <select className="input w-32" value={veg} onChange={(e) => update('veg', e.target.value)} aria-label="Veg filter">
            <option value="">All food</option>
            <option value="true">Veg only</option>
            <option value="false">Non-veg</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => update('category', c)} className={category === c ? 'chip-on' : 'chip-off'}>
            {c !== 'All' && <span className="mr-1">{CATEGORY_EMOJI[c]}</span>}
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 text-ink-700">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-brand-600"
            checked={available}
            onChange={(e) => update('available', e.target.checked ? 'true' : '')}
          />
          Show available only
        </label>
        <div className="flex items-center gap-3 text-ink-500">
          {!loading && <span>{foods.length} item{foods.length === 1 ? '' : 's'}</span>}
          {activeFilters > 0 && (
            <button
              className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
              onClick={() => {
                setSearch('');
                setParams({}, { replace: true });
              }}
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <GridSkeleton />
        ) : error ? (
          <EmptyState emoji="⚠️" title="Couldn't load the menu" message={error} action={<button className="btn-primary" onClick={() => setParams(new URLSearchParams(params))}>Try again</button>} />
        ) : foods.length === 0 ? (
          <EmptyState emoji="🔍" title="No food matches your search" message="Try a different word or clear the filters." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {foods.map((f) => <FoodCard key={f._id} food={f} />)}
          </div>
        )}
      </div>
    </div>
  );
}
