import { Loader2 } from 'lucide-react';

export const Spinner = ({ className = 'h-5 w-5' }) => <Loader2 className={`animate-spin ${className}`} aria-hidden />;

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-ink-500" role="status">
    <Spinner className="h-8 w-8 text-brand-600" />
    <span className="text-sm">{label}</span>
  </div>
);

export const FoodCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton aspect-[4/3] rounded-none" />
    <div className="space-y-2 p-4">
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-9 w-full" />
    </div>
  </div>
);

export const GridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => (
      <FoodCardSkeleton key={i} />
    ))}
  </div>
);
