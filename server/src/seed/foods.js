// Sample menu: [title, category, price, isVeg, isHealthy, protein(g), calories, emoji, description, featured]
export const SEED_FOODS = [
  ['Masala Dosa', 'Breakfast', 45, true, false, 7, 380, '🥞', 'Crispy rice crepe stuffed with spiced potato, served with sambar and coconut chutney.', true],
  ['Idli Sambar (2 pcs)', 'Breakfast', 30, true, true, 6, 220, '🍚', 'Soft steamed rice cakes with hot sambar and chutney. Light and filling.', false],
  ['Pongal', 'Breakfast', 35, true, false, 8, 350, '🍲', 'Ghee pongal with pepper, cumin and cashew, served with chutney.', false],
  ['Poori Masala', 'Breakfast', 40, true, false, 7, 420, '🫓', 'Two fluffy pooris with potato masala.', false],
  ['Egg Omelette', 'Breakfast', 30, false, true, 13, 200, '🍳', 'Two-egg omelette with onion, chilli and coriander.', false],

  ['Veg Meals', 'Meals', 80, true, false, 12, 650, '🍛', 'Rice, sambar, rasam, poriyal, kootu, curd, papad and pickle.', true],
  ['Chicken Biryani', 'Meals', 120, false, false, 28, 750, '🍗', 'Dum biryani with tender chicken, served with raita and brinjal gravy.', true],
  ['Egg Biryani', 'Meals', 90, false, false, 18, 650, '🥚', 'Fragrant biryani rice with two masala eggs and raita.', false],
  ['Curd Rice', 'Meals', 40, true, true, 7, 300, '🍚', 'Cool curd rice tempered with mustard and curry leaves.', false],
  ['Chapati Kurma (2 pcs)', 'Meals', 45, true, true, 9, 360, '🫓', 'Soft wheat chapatis with mixed vegetable kurma.', false],

  ['Veg Roll', 'Rolls & Wraps', 40, true, false, 8, 330, '🌯', 'Paratha roll with spiced veggies, onion and mint mayo.', true],
  ['Paneer Tikka Roll', 'Rolls & Wraps', 60, true, false, 16, 420, '🌯', 'Smoky paneer tikka wrapped with onions and green chutney.', false],
  ['Chicken Roll', 'Rolls & Wraps', 65, false, false, 22, 450, '🌯', 'Grilled chicken strips, onion and mayo in a flaky paratha.', true],
  ['Egg Roll', 'Rolls & Wraps', 45, false, false, 13, 380, '🌯', 'Egg-coated paratha rolled with onions and sauces.', false],

  ['Veg Fried Rice', 'Chinese', 60, true, false, 8, 480, '🍚', 'Wok-tossed rice with vegetables and soy.', false],
  ['Chicken Fried Rice', 'Chinese', 85, false, false, 22, 560, '🍚', 'Wok fried rice with chicken, egg and spring onion.', false],
  ['Veg Noodles', 'Chinese', 55, true, false, 8, 450, '🍜', 'Hakka noodles with crunchy vegetables.', false],
  ['Gobi Manchurian', 'Chinese', 50, true, false, 5, 360, '🥦', 'Crispy cauliflower tossed in tangy Manchurian sauce.', false],
  ['Chilli Chicken', 'Chinese', 90, false, false, 25, 420, '🌶️', 'Indo-Chinese chicken with capsicum and onion.', false],

  ['Veg Sandwich', 'Snacks', 30, true, true, 6, 250, '🥪', 'Grilled sandwich with cucumber, tomato, potato and mint chutney.', true],
  ['Samosa (2 pcs)', 'Snacks', 20, true, false, 4, 300, '🥟', 'Crispy pastry stuffed with spiced potatoes and peas.', false],
  ['Vada (2 pcs)', 'Snacks', 20, true, false, 5, 280, '🍩', 'Crispy medu vada with coconut chutney.', false],
  ['Sprouts Salad', 'Snacks', 35, true, true, 12, 180, '🥗', 'Moong sprouts, tomato, onion, lemon and chaat masala.', true],
  ['Boiled Eggs (2 pcs)', 'Snacks', 25, false, true, 12, 155, '🥚', 'Two boiled eggs with pepper and salt.', false],
  ['Paneer Puff', 'Snacks', 25, true, false, 7, 290, '🥐', 'Flaky puff pastry with spicy paneer filling.', false],
  ['French Fries', 'Snacks', 45, true, false, 3, 365, '🍟', 'Crispy salted fries with ketchup.', false],

  ['Fresh Lime Juice', 'Beverages', 20, true, true, 0, 60, '🍋', 'Freshly squeezed lime with a hint of mint. Sweet or salted.', false],
  ['Fresh Fruit Juice', 'Beverages', 30, true, true, 1, 120, '🧃', 'Seasonal fresh fruit juice with no added colour.', true],
  ['Masala Tea', 'Beverages', 12, true, false, 2, 90, '🍵', 'Hot ginger-cardamom tea.', false],
  ['Filter Coffee', 'Beverages', 15, true, false, 2, 100, '☕', 'Strong South Indian filter coffee.', false],
  ['Banana Milkshake', 'Beverages', 40, true, true, 8, 260, '🥤', 'Thick banana shake made with chilled milk.', false],
  ['Buttermilk', 'Beverages', 15, true, true, 3, 50, '🥛', 'Spiced buttermilk with curry leaves and ginger.', false],

  ['Gulab Jamun (2 pcs)', 'Desserts', 25, true, false, 3, 300, '🍡', 'Soft khoya dumplings in rose syrup.', false],
  ['Fruit Bowl', 'Desserts', 35, true, true, 2, 140, '🍉', 'Fresh cut seasonal fruits.', false],
  ['Ice Cream Cup', 'Desserts', 30, true, false, 3, 210, '🍨', 'Vanilla or chocolate ice cream cup.', false],
];

const PALETTES = {
  Breakfast: ['#fff4e0', '#ffd8a8'],
  Meals: ['#fff0e6', '#ffc9a3'],
  'Rolls & Wraps': ['#fff3d6', '#ffd27a'],
  Chinese: ['#ffe8e3', '#ffb3a3'],
  Snacks: ['#fff7d6', '#ffe08a'],
  Beverages: ['#e6f7f2', '#a8e6cf'],
  Desserts: ['#fde8f1', '#f8bbd9'],
};

/** Creates a simple illustrated SVG so the project works without any external image hosting. */
export function foodSvg(emoji, category) {
  const [a, b] = PALETTES[category] || ['#f3f4f6', '#e5e7eb'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="450" fill="url(#g)"/>
  <circle cx="300" cy="235" r="150" fill="#ffffff" opacity="0.55"/>
  <circle cx="300" cy="235" r="118" fill="#ffffff" opacity="0.7"/>
  <text x="300" y="235" font-size="150" text-anchor="middle" dominant-baseline="central"
    font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${emoji}</text>
</svg>`;
}
