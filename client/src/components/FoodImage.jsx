import { useState } from 'react';
import { imageUrl } from '../api/client.js';
import { CATEGORY_EMOJI } from '../utils/constants.js';

// Exact dish photos added from image results whose subject matched the menu item.
// Items without a verified match deliberately use their own uploaded menu asset
// rather than borrowing an unrelated photograph.
const VERIFIED_PHOTOS = {
  // Exact dish photographs from Wikimedia Commons; attribution is recorded in FOOD_IMAGE_CREDITS.md.
  'Parotta Salna': 'https://commons.wikimedia.org/wiki/Special:FilePath/Soru%20from%20south%20India%20parotta%20salna.jpg',
  'Parotta Salna (2 pcs)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Soru%20from%20south%20India%20parotta%20salna.jpg',
  'Gulab Jamun (2 pcs)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Gulab%20jamun%20in%20a%20cup.jpg',
  'Gulab Jamun': 'https://commons.wikimedia.org/wiki/Special:FilePath/Gulab%20jamun%20in%20a%20cup.jpg',
  'Chicken Biryani': 'https://commons.wikimedia.org/wiki/Special:FilePath/Chicken%20biryani%202023.jpg',
  'Chicken Biriyani': 'https://commons.wikimedia.org/wiki/Special:FilePath/Chicken%20biryani%202023.jpg',
  'Fresh Lime Juice': 'https://commons.wikimedia.org/wiki/Special:FilePath/Neemboo-Paani%20(Lime%20Water).JPG',
  'Fresh Lime Juice (Sweet)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Neemboo-Paani%20(Lime%20Water).JPG',
  'Fresh Lime Juice (Salt)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Neemboo-Paani%20(Lime%20Water).JPG',
  'Paneer Tikka Roll': 'https://commons.wikimedia.org/wiki/Special:FilePath/Paneer_kathi_roll_homemade.jpg',
  'Panner Tikka Roll': 'https://commons.wikimedia.org/wiki/Special:FilePath/Paneer_kathi_roll_homemade.jpg',
  'Paneer Tikka Roll (1 pc)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Paneer_kathi_roll_homemade.jpg',
  'Chicken Roll': 'https://commons.wikimedia.org/wiki/Special:FilePath/Kolkata%20Chicken%20Roll.jpg',
  'Chicken Roll (1 pc)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Kolkata%20Chicken%20Roll.jpg',
  // Indian Kolkata-style egg roll, Wikimedia Commons (Hrishikes, CC BY-SA 4.0).
  'Egg Roll': 'https://commons.wikimedia.org/wiki/Special:FilePath/EGG%20ROLL.JPG',
  'Gobi Manchurian': 'https://commons.wikimedia.org/wiki/Special:FilePath/Dry%20Gobi%20Manchurians.JPG',
  'Sprouts Salad': 'https://commons.wikimedia.org/wiki/Special:FilePath/Sprouts%20Salad.JPG',
  'Fruit Bowl': 'https://commons.wikimedia.org/wiki/Special:FilePath/Fruit%20Salad%20Or%20Fruit%20Bowl.jpg',
  'Buttermilk': 'https://commons.wikimedia.org/wiki/Special:FilePath/Masala%20Buttermilk.JPG',
  'Butter Milk': 'https://commons.wikimedia.org/wiki/Special:FilePath/Masala%20Buttermilk.JPG',
  'Banana Milkshake': 'https://commons.wikimedia.org/wiki/Special:FilePath/Banana%20Milkshake.jpg',
  'Boiled Eggs': 'https://commons.wikimedia.org/wiki/Special:FilePath/Boiled%20eggs%20on%20a%20white%20plate.jpg',
  'Curd Rice': 'https://static.toiimg.com/photo/64933517.cms',
  'Ghee Roast Dosa': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/539b303d3eb4bf5701ff306c15858375',
  // Kal Dosa: Wikimedia Commons, CC BY-SA 4.0 (credit: Sannidhishetty).
  'Kal Dosa (2 pcs)': 'https://upload.wikimedia.org/wikipedia/commons/1/19/Dosa_with_Coconut_Chutney.jpg',
  // Onion Uttapam: Banana Leaf Kitchen menu photo.
  'Onion Uttapam': 'https://static.wixstatic.com/media/ec36cd_07e4edcdc56341ab85760d6339cc67d3~mv2.jpg',
  'Rava Upma': 'https://media.assettype.com/gulfnews%2F2024-11-18%2F1l8puqn9%2Fguide_to_making_rava_upma_at_home_17f69d100ee_original_ratio.jpg',
  // Wikimedia Commons dish-specific photographs (CC BY-SA; see source credits).
  'Kuzhi Paniyaram (6 pcs)': 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Kuzhi_Paniyaram-Grand_Sweets_and_Snacks-Chennai%2C_Tamil_Nadu-0620.jpg',
  'Idiyappam (3 pcs)': 'https://upload.wikimedia.org/wikipedia/commons/7/75/Idiyapam_with_Chutney.jpg',
  'Onion Uttapam': 'https://upload.wikimedia.org/wikipedia/commons/8/80/Tamil_Uthappam.jpg',
  'Kanchipuram Idli': 'https://commons.wikimedia.org/wiki/Special:FilePath/KanjipuramIdli%20Sanklap%20Sankalp%20Mumbai.jpg',
  'Sambar Sadam': 'https://commons.wikimedia.org/wiki/Special:FilePath/Sambar%20Rice.jpg',
  'Chicken 65': 'https://commons.wikimedia.org/wiki/Special:FilePath/Chicken%2065%201.jpg',
  'Mutton Biryani': 'https://commons.wikimedia.org/wiki/Special:FilePath/Tamil%20Nadu%20Biriyani.jpg',
  'Sundal': 'https://commons.wikimedia.org/wiki/Special:FilePath/Sundal%20having%20mango.JPG',
  'Milagai Bajji (2 pcs)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Bajji.jpeg',
  'Fish Meals': 'https://commons.wikimedia.org/wiki/Special:FilePath/Tamil%20Nadu%20Fish%20Curry.jpg',
  'Puliyodarai': 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Puliyogare.jpg',
  'Tomato Rice': 'https://upload.wikimedia.org/wikipedia/commons/2/2b/Tomato_Rice_-_1.jpg',
  'Poori Masala': 'https://commons.wikimedia.org/wiki/Special:FilePath/Poori%20Masala%20Tamil%20Nadu.jpg',
  'Pongal': 'https://commons.wikimedia.org/wiki/Special:FilePath/Ven%20Pongal%20with%20cashew.jpg',
  'Veg Meals': 'https://commons.wikimedia.org/wiki/Special:FilePath/South%20Indian%20Meal%20from%20Erode.jpg',
  'Vada (2 pcs)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Tamil%20Food%20-%20Methu%20Vada.jpg',
  'Boiled Eggs (2 pcs)': 'https://commons.wikimedia.org/wiki/Special:FilePath/Boiled%20eggs%20on%20a%20white%20plate.jpg',
  'Ragi Dosa': 'https://commons.wikimedia.org/wiki/Special:FilePath/Ragi%20dosa.JPG',
  'Lemon Rice': 'https://commons.wikimedia.org/wiki/Special:FilePath/South%20Indian%20Lemon%20rice.jpg',
  'Coconut Rice': 'https://commons.wikimedia.org/wiki/Special:FilePath/Coconut%20rice.jpg',
  'Kuska': 'https://commons.wikimedia.org/wiki/Special:FilePath/Plain%20biriyani%28kushka%29.jpg',
  'Paal Payasam': 'https://commons.wikimedia.org/wiki/Special:FilePath/Paal%20payasam%201.jpg',
  'Nannari Sarbath': 'https://commons.wikimedia.org/wiki/Special:FilePath/Nannari%20sarbath.jpg',
  'Sukku Malli Coffee': 'https://commons.wikimedia.org/wiki/Special:FilePath/Sukkumalli%20Coffee%20or%20Dry%20Ginger%20Coffee.jpg',
  'Keerai Kootu Meals': 'https://commons.wikimedia.org/wiki/Special:FilePath/Spinach%20recipes%20or%20keerai%20kadayal.jpg',
  'Kothu Parotta': 'https://images.deliveryhero.io/image/talabat/MenuItems/MADURAI_SPLKOTTHU_POROTTA638343723861635700.jpg',
  'Sakkarai Pongal': 'https://aahaaramonline.com/wp-content/uploads/2013/01/Sakkarai_Pongal-683x1024.jpg',
  'Mysore Pak': 'https://images.chefpriya.com/traditional-ghee-mysore-pak-delight.png',
  'Jigarthanda': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/FOOD_CATALOG/IMAGES/CMS/2024/10/13/b1b75483-08e6-471c-9eab-1cf09b2d8749_c9cf8a22-3e13-4205-abc6-cbcd29dfa5d5.jpg',
  'Panagam': 'https://sweetkaramcoffee.in/cdn/shop/files/WhatsApp_Image_2026-04-23_at_9.23.05_PM.jpg?v=1776959908',
  'Masala Vadai (2 pcs)': 'https://www.malaymail.com/malaymail/uploads/images/2025/10/07/302876.jpg',
};

const UNSPLASH_PHOTOS = {
  'Masala Dosa': 'photo-1668236543090-82eba5ee5976',
  'Idli Sambar (2 pcs)': 'photo-1589301760014-d929f3979dbc',
  'Egg Omelette': 'photo-1525351484163-7529414344d8',
  'Chicken Biryani': 'photo-1563379091339-03246963d51a',
  'Egg Biryani': 'photo-1589302168068-964664d93dc0',
  'Chapati Kurma (2 pcs)': 'photo-1585937421612-70a008356fbe',
  'Veg Roll': 'photo-1626700051175-6818013e1d4f',
  'Veg Fried Rice': 'photo-1603133872878-684f208fb84b',
  'Chicken Fried Rice': 'photo-1603133872878-684f208fb84b',
  'Veg Noodles': 'photo-1569718212165-3a8278d5f624',
  'Chilli Chicken': 'photo-1604908176997-125f25cc6f3d',
  'Veg Sandwich': 'photo-1528735602780-2552fd46c7af',
  'Samosa (2 pcs)': 'photo-1601050690597-df0568f70950',
  'Paneer Puff': 'photo-1626082927389-6cd097cdc6ec',
  'French Fries': 'photo-1573080496219-bb080dd4f877',
  'Fresh Lime Juice': 'photo-1513558161293-cdaf765edfd4',
  'Fresh Fruit Juice': 'photo-1613478223719-2ab802602423',
  'Masala Tea': 'photo-1544787219-7f47ccb76574',
  'Filter Coffee': 'photo-1495474472287-4d71bcdd2085',
  'Gulab Jamun (2 pcs)': 'photo-1601303516534-7b2e3e6b1c0f',
  'Ice Cream Cup': 'photo-1563805042-7684c019e1cb',
};

function getPhoto(name) {
  if (VERIFIED_PHOTOS[name]) return VERIFIED_PHOTOS[name];
  const id = UNSPLASH_PHOTOS[name];
  return id ? `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=75` : '';
}

export default function FoodImage({ src, alt, category, className = '' }) {
  const photo = getPhoto(alt);
  const [useUploaded, setUseUploaded] = useState(!photo);
  const selected = !useUploaded && photo ? photo : src ? imageUrl(src) : '';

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
      onError={() => {
        if (!useUploaded) setUseUploaded(true);
      }}
      className={`object-cover ${className}`}
    />
  );
}
