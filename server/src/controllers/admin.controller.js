import Order from '../models/Order.js';
import User from '../models/User.js';
import * as analytics from '../services/analytics.service.js';
import * as orderService from '../services/order.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, parsePagination } from '../utils/helpers.js';

// GET /api/admin/stats
export const stats = asyncHandler(async (_req, res) => {
  const [metrics, recentOrders, daily] = await Promise.all([
    analytics.dashboardStats(),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('userId', 'name email'),
    analytics.salesSeries('daily'),
  ]);
  res.json({ success: true, metrics, recentOrders, daily });
});

// GET /api/admin/analytics?range=daily|weekly|monthly
export const analyticsReport = asyncHandler(async (req, res) => {
  const range = ['daily', 'weekly', 'monthly'].includes(req.query.range) ? req.query.range : 'daily';
  const [series, topFoods, categories] = await Promise.all([
    analytics.salesSeries(range),
    analytics.topFoods(8),
    analytics.categorySales(),
  ]);
  const totals = series.reduce(
    (acc, p) => ({ revenue: acc.revenue + p.revenue, orders: acc.orders + p.orders }),
    { revenue: 0, orders: 0 }
  );
  res.json({ success: true, range, series, totals, topFoods, categories });
});

// GET /api/admin/orders?status=&search=&page=
export const listOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status;
  if (req.query.search) {
    filter.orderNumber = new RegExp(escapeRegex(req.query.search.trim().slice(0, 30)), 'i');
  }
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 15 });
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'name email phone'),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) || 1 });
});

// GET /api/admin/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('userId', 'name email phone');
  if (!order) throw ApiError.notFound('Order not found');
  res.json({ success: true, order });
});

// PATCH /api/admin/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.changeStatus(req.params.id, req.body.status, req.body.reason);
  await order.populate('userId', 'name email phone');
  res.json({ success: true, order, message: `Order ${order.orderNumber} → ${order.status}` });
});

// GET /api/admin/users
export const listUsers = asyncHandler(async (req, res) => {
  const filter = { role: 'student' };
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search.trim().slice(0, 50)), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20 });
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  const counts = await Order.aggregate([
    { $match: { userId: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$userId', orders: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
  ]);
  const byId = new Map(counts.map((c) => [c._id.toString(), c]));
  res.json({
    success: true,
    users: users.map(({ password, resetPasswordToken, resetPasswordExpires, __v, ...u }) => ({
      ...u,
      orders: byId.get(u._id.toString())?.orders || 0,
      spent: byId.get(u._id.toString())?.spent || 0,
    })),
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
  });
});
