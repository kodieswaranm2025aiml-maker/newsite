import { Clock, IndianRupee, ShoppingBag, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getErrorMessage } from '../../api/client.js';
import { adminApi } from '../../api/services.js';
import EmptyState from '../../components/EmptyState.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { money, timeAgo } from '../../utils/format.js';
import StatCard from './StatCard.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = () => adminApi.stats().then(setData).catch((err) => setError(getErrorMessage(err)));
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  if (error) return <EmptyState emoji="⚠️" title="Couldn't load dashboard" message={error} />;
  if (!data) return <PageLoader />;
  const { metrics, recentOrders, daily } = data;
  const chart = daily.map((d) => ({ ...d, day: new Date(d.label).toLocaleDateString('en-IN', { weekday: 'short' }) }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-ink-500">Today: {metrics.todayOrders} orders · {money(metrics.todayRevenue)} revenue</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total students" value={metrics.totalUsers} tone="blue" />
        <StatCard icon={ShoppingBag} label="Total orders" value={metrics.totalOrders} tone="brand" />
        <StatCard icon={IndianRupee} label="Revenue" value={money(metrics.revenue)} hint="Excludes rejected & cancelled" tone="leaf" />
        <StatCard icon={Clock} label="Pending orders" value={metrics.pendingOrders} hint="Placed, accepted, preparing or ready" tone="amber" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Revenue, last 7 days</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={chart} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ea580c" stopOpacity={0.3} />
                    <stop offset="1" stopColor="#ea580c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#efede7" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip formatter={(v) => money(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#ea580c" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
          </div>
          <ul className="divide-y divide-ink-100">
            {recentOrders.map((o) => (
              <li key={o._id} className="flex items-center justify-between gap-2 py-3 text-sm">
                <span className="min-w-0">
                  <span className="block font-semibold">{o.orderNumber}</span>
                  <span className="block truncate text-xs text-ink-500">{o.userId?.name || 'Deleted user'} · {timeAgo(o.createdAt)}</span>
                </span>
                <span className="flex flex-col items-end gap-1"><StatusBadge status={o.status} /><span className="font-semibold">{money(o.totalPrice)}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={ShoppingBag} label="Food items on menu" value={metrics.totalFoods} hint={`${metrics.unavailableFoods} marked unavailable`} />
        <StatCard icon={Clock} label="Order status mix" value={Object.keys(metrics.statusBreakdown).length} hint={Object.entries(metrics.statusBreakdown).map(([k, v]) => `${k}: ${v}`).join(' · ')} tone="blue" />
      </div>
    </div>
  );
}
