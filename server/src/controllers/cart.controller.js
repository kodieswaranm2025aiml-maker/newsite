import * as cartService from '../services/cart.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, cart: await cartService.getCart(req.user._id) });
});

export const addToCart = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, req.body.foodId, req.body.quantity || 1);
  res.json({ success: true, cart, message: 'Added to cart' });
});

export const addManyToCart = asyncHandler(async (req, res) => {
  const { cart, skipped } = await cartService.addMany(req.user._id, req.body.items);
  res.json({
    success: true,
    cart,
    skipped,
    message: skipped ? `Added to cart (${skipped} unavailable item(s) skipped)` : 'Added to cart',
  });
});

export const updateQuantity = asyncHandler(async (req, res) => {
  const cart = await cartService.setQuantity(req.user._id, req.params.foodId, req.body.quantity);
  res.json({ success: true, cart });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.foodId);
  res.json({ success: true, cart, message: 'Removed from cart' });
});

export const clearCart = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user._id);
  res.json({ success: true, cart: await cartService.getCart(req.user._id) });
});
