import crypto from 'crypto';
import mongoose from 'mongoose';

export const ORDER_STATUSES = [
  'Placed',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
  'Rejected',
  'Cancelled',
];
export const ACTIVE_STATUSES = ['Placed', 'Accepted', 'Preparing', 'Ready'];

// Which status an order may move to next (admin side).
export const STATUS_FLOW = {
  Placed: ['Accepted', 'Rejected'],
  Accepted: ['Preparing', 'Rejected'],
  Preparing: ['Ready'],
  Ready: ['Completed'],
  Completed: [],
  Rejected: [],
  Cancelled: [],
};

const orderItemSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
    category: { type: String, default: '' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, 'Order must contain at least one item'],
    },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'Placed' },
    paymentMethod: { type: String, enum: ['cash', 'upi', 'card'], default: 'cash' },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    fulfillment: { type: String, enum: ['pickup', 'delivery'], default: 'pickup' },
    deliveryLocation: { type: String, trim: true, default: '' },
    note: { type: String, trim: true, default: '', maxlength: 200 },
    rejectionReason: { type: String, default: '' },
    statusHistory: {
      type: [
        new mongoose.Schema(
          {
            status: { type: String, enum: ORDER_STATUSES },
            at: { type: Date, default: Date.now },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

orderSchema.pre('validate', async function assignOrderNumber() {
  if (!this.orderNumber) {
    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    this.orderNumber = `CN-${stamp}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  }
});

orderSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Order', orderSchema);
