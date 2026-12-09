import mongoose from 'mongoose';

export const CATEGORIES = [
  'Breakfast',
  'Meals',
  'Snacks',
  'Rolls & Wraps',
  'Chinese',
  'Beverages',
  'Desserts',
];

const foodSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 80 },
    description: { type: String, trim: true, default: '', maxlength: 500 },
    category: { type: String, required: true, enum: CATEGORIES },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    availability: { type: Boolean, default: true },
    isVeg: { type: Boolean, default: true },
    isHealthy: { type: Boolean, default: false },
    protein: { type: Number, default: 0, min: 0 }, // grams per serving
    calories: { type: Number, default: 0, min: 0 }, // kcal per serving
    prepTime: { type: Number, default: 10, min: 0 }, // minutes
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 4, min: 0, max: 5 },
    orderCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

foodSchema.index({ category: 1, price: 1 });
foodSchema.index({ availability: 1, orderCount: -1 });

foodSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Food', foodSchema);
