import { body, param, query } from 'express-validator';
import { CATEGORIES } from '../models/Food.js';
import { ORDER_STATUSES } from '../models/Order.js';
import { PREFERENCE_KEYS } from '../services/recommendation.service.js';

const email = (field = 'email') =>
  body(field).trim().toLowerCase().isEmail().withMessage('Enter a valid email address');

const password = (field) =>
  body(field)
    .isLength({ min: 6, max: 64 })
    .withMessage('Password must be 6–64 characters')
    .matches(/\d/)
    .withMessage('Password must contain at least one number');

const phone = body('phone')
  .optional({ values: 'falsy' })
  .trim()
  .matches(/^[0-9+\-\s]{7,15}$/)
  .withMessage('Enter a valid phone number');

const optionalNumber = (field, opts) =>
  body(field).optional({ values: 'falsy' }).isFloat(opts).withMessage(`Invalid ${field}`);

const foodCommon = [
  body('description').optional().isLength({ max: 500 }).withMessage('Description is too long'),
  optionalNumber('protein', { min: 0, max: 500 }),
  optionalNumber('calories', { min: 0, max: 5000 }),
  optionalNumber('prepTime', { min: 0, max: 180 }),
  optionalNumber('rating', { min: 0, max: 5 }),
  body('imageUrl')
    .optional({ values: 'falsy' })
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Image URL must start with http:// or https://'),
];

export const rules = {
  mongoId: (name = 'id') => [param(name).isMongoId().withMessage('Invalid id')],

  register: [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
    email(),
    password('password'),
    phone,
  ],
  login: [email(), body('password').notEmpty().withMessage('Password is required')],
  updateProfile: [
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
    body('email').optional().trim().toLowerCase().isEmail().withMessage('Enter a valid email address'),
    phone,
  ],
  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    password('newPassword'),
  ],
  forgotPassword: [email()],
  resetPassword: [
    param('token').isHexadecimal().isLength({ min: 64, max: 64 }).withMessage('Invalid reset link'),
    password('password'),
  ],

  createFood: [
    body('title').trim().isLength({ min: 2, max: 80 }).withMessage('Title must be 2–80 characters'),
    body('category').isIn(CATEGORIES).withMessage('Choose a valid category'),
    body('price').isFloat({ min: 0, max: 10000 }).withMessage('Price must be between 0 and 10000'),
    ...foodCommon,
  ],
  updateFood: [
    body('title').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Title must be 2–80 characters'),
    body('category').optional().isIn(CATEGORIES).withMessage('Choose a valid category'),
    body('price').optional().isFloat({ min: 0, max: 10000 }).withMessage('Price must be between 0 and 10000'),
    ...foodCommon,
  ],
  availability: [body('availability').isBoolean().withMessage('availability must be true or false').toBoolean()],

  cartAdd: [
    body('foodId').isMongoId().withMessage('Invalid food id'),
    body('quantity').optional().isInt({ min: 1, max: 20 }).withMessage('Quantity must be 1–20').toInt(),
  ],
  cartBulk: [
    body('items').isArray({ min: 1, max: 20 }).withMessage('items must be a non-empty array'),
    body('items.*.foodId').isMongoId().withMessage('Invalid food id'),
    body('items.*.quantity').optional().isInt({ min: 1, max: 20 }).toInt(),
  ],
  cartUpdate: [
    param('foodId').isMongoId().withMessage('Invalid food id'),
    body('quantity').isInt({ min: 0, max: 20 }).withMessage('Quantity must be 0–20').toInt(),
  ],

  placeOrder: [
    body('fulfillment').isIn(['pickup', 'delivery']).withMessage('Choose pickup or delivery'),
    body('deliveryLocation')
      .if(body('fulfillment').equals('delivery'))
      .trim()
      .isLength({ min: 3, max: 120 })
      .withMessage('Enter a delivery location (e.g. Block A, Room 204)'),
    body('paymentMethod').isIn(['cash', 'upi', 'card']).withMessage('Choose a payment method'),
    body('note').optional().trim().isLength({ max: 200 }).withMessage('Note is too long'),
  ],
  orderStatus: [
    param('id').isMongoId().withMessage('Invalid id'),
    body('status').isIn(ORDER_STATUSES).withMessage('Invalid status'),
    body('reason').optional().trim().isLength({ max: 200 }),
  ],

  recommend: [
    query('budget')
      .isFloat({ min: 10, max: 5000 })
      .withMessage('Budget must be between ₹10 and ₹5000')
      .toFloat(),
    query('preference').optional().isIn(PREFERENCE_KEYS).withMessage('Invalid preference'),
    query('limit').optional().isInt({ min: 1, max: 10 }).toInt(),
  ],
};
