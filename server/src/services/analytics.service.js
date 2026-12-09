import Food from '../models/Food.js';
import Order, { ACTIVE_STATUSES } from '../models/Order.js';
import User from '../models/User.js';
import { env } from '../config/env.js';

// Orders that count as real revenue
const REVENUE_MATCH = { status: { $nin: ['Rejected', 'Cancelled'] } };

export async function dashboardStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [totalUsers, totalOrders, pendingOrders, revenueAgg, todayAgg, totalFoods, unavailableFoods] =
    await Promise.all([
      User.countDocuments({ role: 'student' }),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ACTIVE_STATUSES } }),
      Order.aggregate([{ $match: REVENUE_MATCH }, { $group: { _id: null, sum: { $sum: '$totalPrice' } } }]),
      Order.aggregate([
        { $match: { ...REVENUE_MATCH, createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, sum: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
      ]),
      Food.countDocuments(),
      Food.countDocuments({ availability: false }),
    ]);

  const statusBreakdown = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

  return {
    totalUsers,
    totalOrders,
    pendingOrders,
    revenue: revenueAgg[0]?.sum || 0,
    todayRevenue: todayAgg[0]?.sum || 0,
    todayOrders: todayAgg[0]?.count || 0,
    totalFoods,
    unavailableFoods,
    statusBreakdown: Object.fromEntries(statusBreakdown.map((s) => [s._id, s.count])),
  };
}

const RANGES = {
  // last 7 days, grouped per day
  daily: { days: 7, format: '%Y-%m-%d', step: 'day', points: 7 },
  // last 8 weeks, grouped per ISO week
  weekly: { days: 56, format: '%G-W%V', step: 'week', points: 8 },
  // last 12 months, grouped per month
  monthly: { days: 365, format: '%Y-%m', step: 'month', points: 12 },
};

function formatKey(date, step) {
  const tz = env.timezone;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  if (step === 'day') return `${parts.year}-${parts.month}-${parts.day}`;
  if (step === 'month') return `${parts.year}-${parts.month}`;
  // ISO week
  const d = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function bucketKeys(range) {
  const { step, points } = RANGES[range];
  const keys = [];
  const now = new Date();
  for (let i = points - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    if (step === 'day') d.setDate(d.getDate() - i);
    if (step === 'week') d.setDate(d.getDate() - i * 7);
    if (step === 'month') {
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
    }
    keys.push(formatKey(d, step));
  }
  return keys;
}

/** Sales grouped by day / week / month, with empty buckets filled with zero. */
export async function salesSeries(range = 'daily') {
  const cfg = RANGES[range] || RANGES.daily;
  const since = new Date(Date.now() - cfg.days * 24 * 60 * 60 * 1000);

  const rows = await Order.aggregate([
    { $match: { ...REVENUE_MATCH, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: cfg.format, date: '$createdAt', timezone: env.timezone } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
  ]);
  const byKey = new Map(rows.map((r) => [r._id, r]));

  return bucketKeys(range in RANGES ? range : 'daily').map((key) => ({
    label: key,
    revenue: byKey.get(key)?.revenue || 0,
    orders: byKey.get(key)?.orders || 0,
  }));
}

export async function topFoods(limit = 8) {
  return Order.aggregate([
    { $match: REVENUE_MATCH },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.food',
        title: { $first: '$items.title' },
        image: { $first: '$items.image' },
        category: { $first: '$items.category' },
        quantity: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { quantity: -1 } },
    { $limit: limit },
  ]);
}

export async function categorySales() {
  return Order.aggregate([
    { $match: REVENUE_MATCH },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.category',
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        quantity: { $sum: '$items.quantity' },
      },
    },
    { $sort: { revenue: -1 } },
  ]);
}
