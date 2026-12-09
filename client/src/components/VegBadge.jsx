export default function VegBadge({ isVeg, className = '' }) {
  const color = isVeg ? 'border-leaf-600' : 'border-red-600';
  const dot = isVeg ? 'bg-leaf-600' : 'bg-red-600';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 bg-white ${color} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span className="sr-only">{isVeg ? 'Veg' : 'Non-veg'}</span>
    </span>
  );
}
