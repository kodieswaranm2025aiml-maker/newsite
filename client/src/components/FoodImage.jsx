import { useState } from 'react';
import { imageUrl } from '../api/client.js';
import { CATEGORY_EMOJI } from '../utils/constants.js';

// Stable, item-specific Unsplash photo IDs. Avoids random search results changing
// a dish into an unrelated food image on each visit.
const FOOD_PHOTOS = {
  'Masala Dosa': 'photo-1668236543090-82eba5ee5976',
  'Idli Sambar (2 pcs)': 'photo-1589301760014-d929f3979dbc',
  'Pongal': 'photo-1547592180-85f173990554',
  'Poori Masala': 'photo-1606491956689-2ea866880c84',
  'Egg Omelette': 'photo-1525351484163-7529414344d8',
  'Veg Meals': 'photo-1547592180-85f173990554',
  'Chicken Biryani': 'photo-1563379091339-03246963d51a',
  'Egg Biryani': 'photo-1589302168068-964664d93dc0',
  'Curd Rice': 'photo-1512621776951-a57141f2eefd',
  'Chapati Kurma (2 pcs)': 'photo-1585937421612-70a008356fbe',
  'Veg Roll': 'photo-1626700051175-6818013e1d4f',
  'Paneer Tikka Roll': 'photo-1601050690597-df0568f70950',
  'Chicken Roll': 'photo-1601050690597-df0568f70950',
  'Egg Roll': 'photo-1525351484163-7529414344d8',
  'Veg Fried Rice': 'photo-1603133872878-684f208fb84b',
  'Chicken Fried Rice': 'photo-1603133872878-684f208fb84b',
  'Veg Noodles': 'photo-1569718212165-3a8278d5f624',
  'Gobi Manchurian': 'photo-1565299624946-b28f40a0ae38',
  'Chilli Chicken': 'photo-1604908176997-125f25cc6f3d',
  'Veg Sandwich': 'photo-1528735602780-2552fd46c7af',
  'Samosa (2 pcs)': 'photo-1601050690597-df0568f70950',
  'Vada (2 pcs)': 'photo-1606491956689-2ea866880c84',
  'Sprouts Salad': 'photo-1512621776951-a57141f2eefd',
  'Boiled Eggs (2 pcs)': 'photo-1525351484163-7529414344d8',
  'Paneer Puff': 'photo-1626082927389-6cd097cdc6ec',
  'French Fries': 'photo-1573080496219-bb080dd4f877',
  'Fresh Lime Juice': 'photo-1513558161293-cdaf765edfd4',
  'Fresh Fruit Juice': 'photo-1613478223719-2ab802602423',
  'Masala Tea': 'photo-1544787219-7f47ccb76574',
  'Filter Coffee': 'photo-1495474472287-4d71bcdd2085',
  'Banana Milkshake': 'photo-1572490122747-3968b75cc699',
  'Buttermilk': 'photo-1547592180-85f173990554',
  'Gulab Jamun (2 pcs)': 'photo-1601303516534-7b2e3e6b1c0f',
  'Fruit Bowl': 'photo-1490645935967-10de6ba17061',
  'Ice Cream Cup': 'photo-1563805042-7684c019e1cb',
};

const photoUrl = (name) => {
  const id = FOOD_PHOTOS[name];
  return id ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=75` : '';
};

/** Loads a stable food photo, then an uploaded menu image, then a category icon. */
export default function FoodImage({ src, alt, category, className = '' }) {
  const [stage, setStage] = useState('photo');
  const photo = photoUrl(alt);
  const selected = stage === 'photo' && photo
    ? photo
    : stage === 'upload' && src
      ? imageUrl(src)
      : '';

  if (!selected) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 ${className}`}>
        <span className="text-5xl" role="img" aria-label={alt}>{CATEGORY_EMOJI[category] || '🍽️'}</span>
      </div>
    );
  }

  return (
    <img
      src={selected}
      alt={alt}
      width="640"
      height="480"
      loading="lazy"
      decoding="async"
      onError={() => setStage((current) => current === 'photo' && src ? 'upload' : 'fallback')}
      className={`object-cover ${className}`}
    />
  );
}
