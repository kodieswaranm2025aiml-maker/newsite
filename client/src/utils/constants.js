export const CATEGORIES = ['Breakfast', 'Meals', 'Snacks', 'Rolls & Wraps', 'Chinese', 'Beverages', 'Desserts'];

export const CATEGORY_EMOJI = {
  Breakfast: '🥞',
  Meals: '🍛',
  Snacks: '🥪',
  'Rolls & Wraps': '🌯',
  Chinese: '🍜',
  Beverages: '🧃',
  Desserts: '🍨',
};

// Student-facing tracking steps
export const TRACK_STEPS = [
  { key: 'Placed', label: 'Order Placed' },
  { key: 'Accepted', label: 'Accepted' },
  { key: 'Preparing', label: 'Preparing' },
  { key: 'Ready', label: 'Ready for Pickup' },
  { key: 'Completed', label: 'Completed' },
];

export const STATUS_STYLES = {
  Placed: 'bg-blue-50 text-blue-700',
  Accepted: 'bg-indigo-50 text-indigo-700',
  Preparing: 'bg-amber-50 text-amber-700',
  Ready: 'bg-leaf-50 text-leaf-700',
  Completed: 'bg-ink-100 text-ink-700',
  Rejected: 'bg-red-50 text-red-700',
  Cancelled: 'bg-red-50 text-red-700',
};

export const STATUS_LABEL = { Ready: 'Ready for Pickup' };

// Next actions for admin
export const NEXT_STATUS = {
  Placed: ['Accepted', 'Rejected'],
  Accepted: ['Preparing', 'Rejected'],
  Preparing: ['Ready'],
  Ready: ['Completed'],
};

export const PREFERENCES = [
  { key: 'any', label: 'Best Value', emoji: '✨' },
  { key: 'veg', label: 'Vegetarian', emoji: '🥦' },
  { key: 'nonveg', label: 'Non-Veg', emoji: '🍗' },
  { key: 'healthy', label: 'Healthy', emoji: '🥗' },
  { key: 'protein', label: 'High Protein', emoji: '💪' },
];

export const PAYMENT_METHODS = [
  { key: 'cash', label: 'Cash at counter' },
  { key: 'upi', label: 'UPI' },
  { key: 'card', label: 'Card' },
];
