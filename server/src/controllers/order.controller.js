import Order from '../models/Order.js';
import * as cartService from '../services/cart.service.js';
import * as orderService from '../services/order.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/helpers.js';

// POST /api/orders
export const placeOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrderFromCart(req.user._id, req.body);
  res.status(201).json({ success: true, order, message: 'Order placed successfully' });
});

// POST /api/orders/:id/demo-payment — development only; never a real gateway confirmation.
export const completeDemoPayment = asyncHandler(async (req, res) => {
  const order = await orderService.completeDemoPayment(req.params.id, req.user._id);
  res.json({ success: true, order, message: 'Demo payment completed. No money was transferred.' });
});

// GET /api/orders/my?status=active|past
export const myOrders = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.status === 'active') filter.status = { $in: ['Placed', 'Accepted', 'Preparing', 'Ready'] };
  if (req.query.status === 'past') filter.status = { $in: ['Completed', 'Rejected', 'Cancelled'] };
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20 });
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) || 1 });
});

// GET /api/orders/:id
export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) throw ApiError.notFound('Order not found');
  res.json({ success: true, order });
});

// PATCH /api/orders/:id/cancel
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelByStudent(req.params.id, req.user._id);
  res.json({ success: true, order, message: 'Order cancelled' });
});

// POST /api/orders/:id/reorder → puts the same items back in the cart
export const reorder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
  if (!order) throw ApiError.notFound('Order not found');
  const { cart, skipped } = await cartService.addMany(
    req.user._id,
    order.items.map((i) => ({ foodId: i.food.toString(), quantity: i.quantity }))
  );
  res.json({
    success: true,
    cart,
    skipped,
    message: skipped
      ? `Items added to cart. ${skipped} item(s) are unavailable right now.`
      : 'All items added to your cart',
  });
});
