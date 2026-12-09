import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../../api/client.js';
import { adminApi } from '../../api/services.js';
import FoodImage from '../../components/FoodImage.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import { money } from '../../utils/format.js';

const RANGES = [
  { key: 'daily', label: 'Daily', hint: 'Last 7 days' },
  { key: 'weekly', label: 'Weekly', hint: 'Last 8 weeks' },
  { key: 'monthly', label: 'Monthly', hint: 'Last 12 months' },
];
const PIE_COLORS = ['#ea580c', '#059669', '#2563eb', '#d97706', '#db2777', '#7c3aed', '#0891b2'];

const prettyLabel = (label, range) => {
  if (range === 'daily') return new Date(label).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  if (range === 'monthly') return new Date(`${label}-01`).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  return label.split('-')[1]; // W49
};

export default function Analytics() {
  const [range, setRange] = useState('daily');
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    adminApi.analytics(range).then(setData).catch((err) => toast.error(getErrorMessage(err)));
  }, [range]);

  const current = RANGES.find((r) => r.key === range);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Sales analytics</h1>
          <p className="text-sm text-ink-500">{current.hint}</p>
        </div>
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-ink-100">
          {RANGES.map((r) => (
            <button key={r.key} onClick={() => setRange(r.key)} className={`rounded-lg px-4 py-1.5 text-sm font-semibold ${range === r.key ? 'bg-brand-600 text-white' : 'text-ink-700'}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {!data ? (
        <PageLoader />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5"><p className="text-sm text-ink-500">Revenue</p><p className="mt-1 text-3xl font-bold">{money(data.totals.revenue)}</p></div>
            <div className="card p-5"><p className="text-sm text-ink-500">Orders</p><p className="mt-1 text-3xl font-bold">{data.totals.orders}</p></div>
            <div className="card p-5"><p className="text-sm text-ink-500">Average order value</p><p className="mt-1 text-3xl font-bold">{money(data.totals.orders ? data.totals.revenue / data.totals.orders : 0)}</p></div>
          </div>

          <section className="card p-5">
            <h2 className="mb-4 font-bold">{current.label} sales</h2>
            <div className="h-80">
              <ResponsiveContainer>
                <BarChart data={data.series.map((d) => ({ ...d, name: prettyLabel(d.label, range) }))} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#efede7" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip formatter={(v, n) => (n === 'revenue' ? money(v) : v)} />
                  <Bar dataKey="revenue" fill="#ea580c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card p-5">
              <h2 className="mb-4 font-bold">Most ordered foods</h2>
              <ol className="space-y-3">
                {data.topFoods.map((f, i) => {
                  const max = data.topFoods[0]?.quantity || 1;
                  return (
                    <li key={f._id} className="flex items-center gap-3">
                      <span className="w-5 text-sm font-bold text-ink-400">{i + 1}</span>
                      <FoodImage src={f.image} alt={f.title} category={f.category} className="h-10 w-10 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold">{f.title}</span><span className="text-ink-500">{f.quantity} sold</span></div>
                        <div className="mt-1 h-2 rounded-full bg-ink-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(f.quantity / max) * 100}%` }} /></div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="card p-5">
              <h2 className="mb-4 font-bold">Revenue by category</h2>
              <div className="h-64">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={data.categories} dataKey="revenue" nameKey="_id" innerRadius={55} outerRadius={95} paddingAngle={2}>
                      {data.categories.map((c, i) => <Cell key={c._id} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => money(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {data.categories.map((c, i) => (
                  <li key={c._id} className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="flex-1 truncate">{c._id}</span><span className="font-semibold">{money(c.revenue)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
