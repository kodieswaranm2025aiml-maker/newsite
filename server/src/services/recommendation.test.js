// Quick self-check for the recommendation engine: `npm run test:reco`
import assert from 'node:assert/strict';
import { recommendCombos } from './recommendation.service.js';

const f = (id, title, price, category, extra = {}) => ({
  _id: id, title, price, category, rating: 4.2, isVeg: true, availability: true, ...extra,
});

const menu = [
  f('1', 'Veg Roll', 40, 'Rolls & Wraps', { protein: 8 }),
  f('2', 'Sandwich', 30, 'Snacks', { protein: 6, isHealthy: true }),
  f('3', 'Fresh Juice', 30, 'Beverages', { isHealthy: true, calories: 120 }),
  f('4', 'Chicken Roll', 60, 'Rolls & Wraps', { isVeg: false, protein: 22 }),
  f('5', 'Masala Tea', 15, 'Beverages'),
  f('6', 'Samosa', 15, 'Snacks'),
  f('7', 'Egg Fried Rice', 70, 'Chinese', { isVeg: false, protein: 14 }),
  f('8', 'Veg Meals', 80, 'Meals', { protein: 12 }),
  f('9', 'Gulab Jamun', 25, 'Desserts'),
  f('10', 'Sprouts Salad', 35, 'Snacks', { isHealthy: true, protein: 10, calories: 180 }),
  f('11', 'Sold Out Biryani', 50, 'Meals', { availability: false }),
];

for (const preference of ['any', 'veg', 'nonveg', 'healthy', 'protein']) {
  const { combos, meta } = recommendCombos(menu, { budget: 100, preference });
  assert.ok(combos.length > 0, `${preference}: should return combos`);
  assert.ok(combos.length <= 5, `${preference}: at most 5 combos`);
  for (const c of combos) {
    assert.ok(c.total <= 100, `${preference}: within budget`);
    assert.ok(!c.items.some((i) => i.title === 'Sold Out Biryani'), 'never recommends unavailable food');
    if (preference === 'veg') assert.ok(c.items.every((i) => i.isVeg));
    if (preference === 'nonveg') assert.ok(c.items.some((i) => !i.isVeg));
    if (preference === 'healthy') assert.ok(c.items.every((i) => i.isHealthy));
  }
  console.log(`\n[${meta.preferenceLabel}] evaluated ${meta.combinationsEvaluated} combos`);
  combos.forEach((c) =>
    console.log(`  #${c.rank} ₹${c.total} score ${c.score} → ${c.items.map((i) => `${i.title} ₹${i.price}`).join(', ')}`)
  );
}

assert.equal(recommendCombos(menu, { budget: 10 }).combos.length, 0, 'tiny budget → no combos');
console.log('\n✅ Recommendation engine tests passed');
