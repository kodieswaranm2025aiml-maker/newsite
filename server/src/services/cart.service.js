import Cart, { MAX_ITEM_QTY } from '../models/Cart.js';
import Food from '../models/Food.js';
import { ApiError } from '../utils/ApiError.js';
import { round2 } from '../utils/helpers.js';

const FOOD_FIELDS = 'title price image category availability isVeg';

/** Returns the user's cart with populated foods. Removes foods that were deleted. */
export async function getCart(userId) {
  let cart = await Cart.findOne({ userId }).populate('items.food', FOOD_FIELDS);
  if (!cart) cart = await Cart.create({ userId, items: [] });

  const before = cart.items.length;
  cart.items = cart.items.filter((i) => i.food); // food deleted by admin
  const total = round2(
    cart.items.reduce((s, i) => s + (i.food.availability ? i.food.price * i.quantity : 0), 0)
  );
  if (before !== cart.items.length || total !== cart.totalAmount) {
    cart.totalAmount = total;
    await cart.save();
  }
  return cart;
}

export async function addItem(userId, foodId, quantity = 1) {
  const food = await Food.findById(foodId);
  if (!food) throw ApiError.notFound('Food item not found');
  if (!food.availability) throw ApiError.badRequest(`${food.title} is currently unavailable`);

  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  const existing = cart.items.find((i) => i.food.toString() === foodId);
  if (existing) existing.quantity = Math.min(MAX_ITEM_QTY, existing.quantity + quantity);
  else cart.items.push({ food: foodId, quantity: Math.min(MAX_ITEM_QTY, quantity) });
  await cart.save();
  return getCart(userId);
}

export async function setQuantity(userId, foodId, quantity) {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw ApiError.notFound('Cart is empty');
  const idx = cart.items.findIndex((i) => i.food.toString() === foodId);
  if (idx === -1) throw ApiError.notFound('Item is not in your cart');
  if (quantity <= 0) cart.items.splice(idx, 1);
  else cart.items[idx].quantity = Math.min(MAX_ITEM_QTY, quantity);
  await cart.save();
  return getCart(userId);
}

export async function removeItem(userId, foodId) {
  await Cart.updateOne({ userId }, { $pull: { items: { food: foodId } } });
  return getCart(userId);
}

export async function clearCart(userId) {
  await Cart.updateOne({ userId }, { $set: { items: [], totalAmount: 0 } }, { upsert: true });
}

/** Adds many items at once (used by Reorder and "Add combo to cart"). Skips unavailable foods. */
export async function addMany(userId, items) {
  const ids = items.map((i) => i.foodId);
  const foods = await Food.find({ _id: { $in: ids }, availability: true }).select('_id title');
  const okIds = new Set(foods.map((f) => f._id.toString()));

  const cart = (await Cart.findOne({ userId })) || new Cart({ userId, items: [] });
  for (const { foodId, quantity = 1 } of items) {
    if (!okIds.has(foodId)) continue;
    const existing = cart.items.find((i) => i.food.toString() === foodId);
    if (existing) existing.quantity = Math.min(MAX_ITEM_QTY, existing.quantity + quantity);
    else cart.items.push({ food: foodId, quantity: Math.min(MAX_ITEM_QTY, quantity) });
  }
  await cart.save();
  const skipped = ids.filter((id) => !okIds.has(id)).length;
  return { cart: await getCart(userId), skipped };
}
