import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="container-app grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg font-bold">
            Campus<span className="text-brand-600">Canteen</span>
          </p>
          <p className="mt-2 text-sm text-ink-500">Skip the queue. Order ahead, pick up hot food between classes.</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Explore</p>
          <ul className="space-y-1.5 text-ink-500">
            <li><Link to="/menu" className="hover:text-brand-700">Full menu</Link></li>
            <li><Link to="/recommend" className="hover:text-brand-700">AI budget combos</Link></li>
            <li><Link to="/orders" className="hover:text-brand-700">Track my order</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold">Canteen hours</p>
          <p className="text-ink-500">Mon – Sat · 7:30 AM – 7:00 PM</p>
          <p className="text-ink-500">Ground floor, Main Block</p>
        </div>
      </div>
      <div className="border-t border-ink-100 py-4 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} Campus Canteen. Built with the MERN stack.
      </div>
    </footer>
  );
}
