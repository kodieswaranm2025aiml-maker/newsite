import { useState } from 'react';
import { imageUrl } from '../api/client.js';
import { CATEGORY_EMOJI } from '../utils/constants.js';

/** Image with a friendly fallback if the file is missing. */
export default function FoodImage({ src, alt, category, className = '' }) {
  const [failed, setFailed] = useState(false);
  const isKothuPorotta = /kothu\s*(porotta|parotta)/i.test(alt || '');
  const imageSrc = isKothuPorotta ? '/kothu-porotta.webp' : src;
  if ((!src && !isKothuPorotta) || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 ${className}`}>
        <span className="text-5xl" role="img" aria-label={alt}>
          {CATEGORY_EMOJI[category] || '🍽️'}
        </span>
      </div>
    );
  }
  return (
    <img
      src={isKothuPorotta ? imageSrc : imageUrl(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
