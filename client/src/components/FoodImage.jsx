import { useState } from 'react';
import { imageUrl } from '../api/client.js';
import { CATEGORY_EMOJI } from '../utils/constants.js';

// Search tags are deliberately specific to each menu name (not shared category placeholders).
const FOOD_SEARCH = {
  'Masala Dosa': 'masala dosa south indian potato dosa',
  'Idli Sambar (2 pcs)': 'idli sambar chutney south indian',
  'Pongal': 'south indian ven pongal pepper cashew',
  'Poori Masala': 'puri poori potato masala indian',
  'Egg Omelette': 'indian masala egg omelette',
  'Veg Meals': 'south indian vegetarian meals thali banana leaf',
  'Chicken Biryani': 'indian chicken dum biryani rice',
  'Egg Biryani': 'indian egg biryani boiled eggs rice',
  'Curd Rice': 'south indian thayir sadam curd rice',
  'Chapati Kurma (2 pcs)': 'indian chapati vegetable kurma',
  'Veg Roll': 'indian vegetable kathi roll wrap',
  'Paneer Tikka Roll': 'paneer tikka kathi roll wrap',
  'Chicken Roll': 'indian chicken kathi roll wrap',
  'Egg Roll': 'kolkata egg roll paratha',
  'Veg Fried Rice': 'indian chinese vegetable fried rice',
  'Chicken Fried Rice': 'chicken egg fried rice',
  'Veg Noodles': 'vegetable hakka noodles',
  'Gobi Manchurian': 'dry gobi manchurian cauliflower',
  'Chilli Chicken': 'indian chinese chilli chicken',
  'Veg Sandwich': 'vegetable grilled sandwich',
  'Samosa (2 pcs)': 'indian potato samosa',
  'Vada (2 pcs)': 'south indian medu vada',
  'Sprouts Salad': 'moong sprouts salad indian',
  'Boiled Eggs (2 pcs)': 'two boiled chicken eggs cut',
  'Paneer Puff': 'indian paneer puff pastry',
  'French Fries': 'golden french fries potato',
  'Fresh Lime Juice': 'fresh lime juice glass mint',
  'Fresh Fruit Juice': 'fresh mixed fruit juice glass',
  'Masala Tea': 'indian masala chai tea glass',
  'Filter Coffee': 'south indian filter coffee davara tumbler',
  'Banana Milkshake': 'banana milkshake tall glass',
  'Buttermilk': 'indian spiced chaas buttermilk glass',
  'Gulab Jamun (2 pcs)': 'indian gulab jamun syrup dessert',
  'Fruit Bowl': 'fresh chopped seasonal fruit bowl',
  'Ice Cream Cup': 'vanilla chocolate ice cream cup',
};

const photoUrl = (name) => {
  const tags = FOOD_SEARCH[name];
  return tags
    ? `https://loremflickr.com/1200/900/${encodeURIComponent(tags)}?lock=${Object.keys(FOOD_SEARCH).indexOf(name) + 1}`
    : '';
};

/** Loads a name-specific food photo, then the menu's uploaded image, then an icon fallback. */
export default function FoodImage({ src, alt, category, className = '' }) {
  const [stage, setStage] = useState('photo');
  const photo = photoUrl(alt);
  const selected = stage === 'photo' && photo ? photo : stage !== 'fallback' && src ? imageUrl(src) : '';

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
      loading="lazy"
      onError={() => setStage((current) => current === 'photo' && src ? 'upload' : 'fallback')}
      className={`object-cover ${className}`}
    />
  );
}
