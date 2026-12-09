export default function EmptyState({ emoji = '🍽️', title, message, action }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center animate-fade-up">
      <div className="text-5xl">{emoji}</div>
      <h3 className="text-lg font-bold">{title}</h3>
      {message && <p className="max-w-sm text-sm text-ink-500">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
