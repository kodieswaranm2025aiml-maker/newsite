import Cart from '../models/Cart.js';
import Food from '../models/Food.js';
import Order, { STATUS_FLOW } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { round2 } from '../utils/helpers.js';
import { clearCart } from './cart.service.js';

/**
 * Creates an order from the user's cart.
 * Prices are always read from the database — never trusted from the client.
 */
export async function placeOrderFromCart(userId, { fulfillment, deliveryLocation, paymentMethod, note }) {
  const cart = await Cart.findOne({ userId }).populate('items.food');
  const lines = (cart?.items || []).filter((i) => i.food);
  if (!lines.length) throw ApiError.badRequest('Your cart is empty');

  const unavailable = lines.filter((i) => !i.food.availability).map((i) => i.food.title);
  if (unavailable.length) {
    throw ApiError.badRequest(
      `Sorry, ${unavailable.join(', ')} ${unavailable.length > 1 ? 'are' : 'is'} no longer available. Remove ${unavailable.length > 1 ? 'them' : 'it'} to continue.`
    );
  }

  const items = lines.map(({ food, quantity }) => ({
    food: food._id,
    title: food.title,
    price: food.price,
    quantity,
    image: food.image,
    category: food.category,
  }));
  const totalPrice = round2(items.reduce((s, i) => s + i.price * i.quantity, 0));

  const order = await Order.create({
    userId,
    items,
    totalPrice,
    fulfillment,
    deliveryLocation: fulfillment === 'delivery' ? deliveryLocation : '',
    paymentMethod,
    // Never mark an online order paid before a payment provider verifies it.
    paymentStatus: 'pending',
    note,
    statusHistory: [{ status: 'Placed' }],
  });

  await Promise.all([
    Food.bulkWrite(
      items.map((i) => ({
        updateOne: { filter: { _id: i.food }, update: { $inc: { orderCount: i.quantity } } },
      }))
    ),
    clearCart(userId),
  ]);

  return order;
}

/**
 * Explicitly demo-only payment completion. Production payments must be verified
 * by a gateway webhook; the browser must never be trusted to confirm a real payment.
 */
export async function completeDemoPayment(orderId, userId) {
  if (process.env.NODE_ENV === 'production') {
    throw ApiError.badRequest('Demo payments are disabled in production. Use the configured payment gateway.');
  }
  const order = await Order.findOne({ _id: orderId, userId });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.paymentMethod === 'cash') throw ApiError.badRequest('Cash orders are paid at the counter');
  if (order.paymentStatus === 'paid') return order;
  order.paymentStatus = 'paid';
  await order.save();
  return order;
}

export async function changeStatus(orderId, nextStatus, reason = '') {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status === nextStatus) return order;

  const allowed = STATUS_FLOW[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw ApiError.badRequest(`Cannot change status from ${order.status} to ${nextStatus}`);
  }

  order.status = nextStatus;
  order.statusHistory.push({ status: nextStatus });
  if (nextStatus === 'Rejected') order.rejectionReason = reason || 'Rejected by canteen';
  if (nextStatus === 'Completed' && order.paymentMethod === 'cash') order.paymentStatus = 'paid';
  await order.save();
  return order;
}

export async function cancelByStudent(orderId, userId) {
  const order = await Order.findOne({ _id: orderId, userId });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status !== 'Placed') {
    throw ApiError.badRequest('Only orders that have not been accepted yet can be cancelled');
  }
  order.status = 'Cancelled';
  order.statusHistory.push({ status: 'Cancelled' });
  await order.save();
  return order;
}
