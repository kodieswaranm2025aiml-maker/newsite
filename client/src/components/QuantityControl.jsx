import { Minus, Plus } from 'lucide-react';
import { Spinner } from './Loader.jsx';

export default function QuantityControl({ value, onChange, busy, size = 'md', max = 20 }) {
  const pad = size === 'sm' ? 'h-8' : 'h-10';
  return (
    <div className={`inline-flex ${pad} items-center overflow-hidden rounded-xl border border-brand-200 bg-brand-50`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        className="flex h-full w-9 items-center justify-center text-brand-700 hover:bg-brand-100 disabled:opacity-40"
        onClick={() => onChange(value - 1)}
        disabled={busy}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="flex w-8 justify-center text-sm font-bold text-brand-800" aria-live="polite">
        {busy ? <Spinner className="h-4 w-4" /> : value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className="flex h-full w-9 items-center justify-center text-brand-700 hover:bg-brand-100 disabled:opacity-40"
        onClick={() => onChange(value + 1)}
        disabled={busy || value >= max}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
