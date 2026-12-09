/**
 * AI Budget Recommendation Engine
 * --------------------------------
 * Think of it like a smart friend at the canteen counter: you tell them
 * "I have ₹100", and they try every sensible plate you could build, then
 * hand you the 5 best ones.
 *
 * How it works:
 *  1. FILTER  – keep only available foods that match the preference
 *               (veg / non-veg / healthy / high-protein / any).
 *  2. SHORTLIST – rank foods by a "value" score and keep the best N, so the
 *               search stays fast even with a big menu.
 *  3. SEARCH  – depth-first search over every combination of 1..MAX_ITEMS
 *               distinct foods whose total fits the budget (branch & bound:
 *               items are sorted by price so we stop early once over budget).
 *  4. SCORE   – each combo gets a 0..100 score from:
 *                 • budget usage   (spend most of what you have, not more)
 *                 • quantity       (more items = fuller meal)
 *                 • balance        (a main + a drink/dessert/snack is better)
 *                 • variety        (different categories)
 *                 • quality        (average rating)
 *                 • preference fit (protein grams, healthy items, ...)
 *  5. DIVERSIFY – pick the top 5, skipping combos that are near-copies of an
 *               already-picked one so the student sees real alternatives.
 *
 * The functions here are pure (no DB access) so they are easy to unit-test.
 */

export const PREFERENCES = {
  any: { label: 'Best Value' },
  veg: { label: 'Vegetarian' },
  nonveg: { label: 'Non-Vegetarian' },
  healthy: { label: 'Healthy' },
  protein: { label: 'High Protein' },
};
export const PREFERENCE_KEYS = Object.keys(PREFERENCES);

const MAIN_CATEGORIES = new Set(['Breakfast', 'Meals', 'Rolls & Wraps', 'Chinese']);
const SIDE_CATEGORIES = new Set(['Snacks', 'Beverages', 'Desserts']);

const MAX_ITEMS = 5; // max different foods in one combo
const SHORTLIST_SIZE = 24; // keep search space small (24C5 ≈ 42k)
const MAX_PER_CATEGORY = 2;
const MAX_OVERLAP = 0.6; // skip combos sharing >60% items with a chosen one
const MAX_NODES = 250_000; // hard safety cap on search work

function poolFor(foods, preference) {
  const available = foods.filter((f) => f.availability !== false && f.price > 0);
  switch (preference) {
    case 'veg':
      return available.filter((f) => f.isVeg);
    case 'healthy':
      return available.filter((f) => f.isHealthy);
    default:
      return available; // 'nonveg' and 'protein' need the full pool (drinks etc.)
  }
}

function itemValue(food, preference) {
  const rating = (food.rating ?? 4) / 5;
  const popularity = Math.min(1, (food.orderCount ?? 0) / 200);
  let v = rating * 0.6 + popularity * 0.4;
  if (preference === 'protein') v += Math.min(1, (food.protein ?? 0) / 25) * 1.5;
  if (preference === 'nonveg' && !food.isVeg) v += 1;
  if (preference === 'healthy' && food.isHealthy) v += 0.5;
  return v;
}

function scoreCombo(items, budget, preference) {
  const total = items.reduce((s, f) => s + f.price, 0);
  const categories = new Set(items.map((f) => f.category));
  const hasMain = items.some((f) => MAIN_CATEGORIES.has(f.category));
  const hasSide = items.some((f) => SIDE_CATEGORIES.has(f.category));
  const protein = items.reduce((s, f) => s + (f.protein || 0), 0);
  const calories = items.reduce((s, f) => s + (f.calories || 0), 0);
  const avgRating = items.reduce((s, f) => s + (f.rating ?? 4), 0) / items.length;

  const usage = total / budget; // 0..1
  const quantity = Math.min(items.length, 4) / 4;
  const balance = hasMain && hasSide ? 1 : hasMain ? 0.6 : 0.3;
  const variety = categories.size / items.length;
  const quality = avgRating / 5;

  let prefFit = 0.5;
  if (preference === 'protein') prefFit = Math.min(1, protein / Math.max(20, budget * 0.35));
  if (preference === 'nonveg') prefFit = items.filter((f) => !f.isVeg).length / items.length;
  if (preference === 'healthy') prefFit = calories ? Math.min(1, 600 / calories) : 0.7;
  if (preference === 'veg') prefFit = 1;

  const weights =
    preference === 'any'
      ? { usage: 0.35, quantity: 0.2, balance: 0.15, variety: 0.1, quality: 0.2, prefFit: 0 }
      : { usage: 0.3, quantity: 0.15, balance: 0.12, variety: 0.08, quality: 0.1, prefFit: 0.25 };

  const score =
    usage * weights.usage +
    quantity * weights.quantity +
    balance * weights.balance +
    variety * weights.variety +
    quality * weights.quality +
    prefFit * weights.prefFit;

  return {
    score: Math.round(score * 1000) / 10, // 0..100 with one decimal
    total,
    protein,
    calories,
    hasMain,
    hasSide,
  };
}

function overlap(a, b) {
  const setB = new Set(b);
  const shared = a.filter((id) => setB.has(id)).length;
  return shared / Math.min(a.length, b.length);
}

function describe(combo, preference, budget) {
  const tags = [];
  const leftover = budget - combo.total;
  if (leftover === 0) tags.push('Uses your full budget');
  else if (leftover <= budget * 0.05) tags.push('Almost exact budget');
  if (combo.hasMain && combo.hasSide) tags.push('Balanced meal');
  if (combo.items.length >= 4) tags.push('Most food');
  if (preference === 'protein' && combo.protein) tags.push(`${combo.protein}g protein`);
  if (preference === 'healthy') tags.push('Healthy picks');
  if (preference === 'veg') tags.push('100% veg');
  if (preference === 'nonveg') tags.push('Non-veg');
  return tags;
}

/**
 * @param {Array} foods     plain food objects (title, price, category, rating, isVeg, ...)
 * @param {Object} options  { budget, preference = 'any', limit = 5 }
 * @returns {{ combos: Array, meta: Object }}
 */
export function recommendCombos(foods, { budget, preference = 'any', limit = 5 }) {
  const pool = poolFor(foods, preference).filter((f) => f.price <= budget);

  const shortlist = pool
    .map((f) => ({ ...f, _id: String(f._id), _value: itemValue(f, preference) }))
    .sort((a, b) => b._value - a._value)
    .slice(0, SHORTLIST_SIZE)
    .sort((a, b) => a.price - b.price); // ascending price enables pruning

  const candidates = [];
  let nodes = 0;

  const dfs = (start, chosen, total, perCategory) => {
    if (chosen.length) {
      const valid =
        preference !== 'nonveg' || chosen.some((f) => !f.isVeg); // non-veg combos need ≥1 non-veg item
      if (valid) {
        const s = scoreCombo(chosen, budget, preference);
        candidates.push({ items: [...chosen], ...s });
      }
    }
    if (chosen.length === MAX_ITEMS) return;

    for (let i = start; i < shortlist.length; i += 1) {
      if (++nodes > MAX_NODES) return;
      const food = shortlist[i];
      if (total + food.price > budget) break; // sorted by price → nothing after fits either
      const count = perCategory[food.category] || 0;
      if (count >= MAX_PER_CATEGORY) continue;
      if (food.category === 'Beverages' && count >= 1) continue; // one drink is enough

      chosen.push(food);
      perCategory[food.category] = count + 1;
      dfs(i + 1, chosen, total + food.price, perCategory);
      perCategory[food.category] = count;
      chosen.pop();
    }
  };

  dfs(0, [], 0, {});

  candidates.sort((a, b) => b.score - a.score || b.total - a.total);

  const picked = [];
  for (const c of candidates) {
    const ids = c.items.map((f) => f._id);
    if (picked.every((p) => overlap(ids, p.ids) <= MAX_OVERLAP)) picked.push({ ...c, ids });
    if (picked.length === limit) break;
  }
  // If the menu is tiny, relax the diversity rule to still return `limit` combos.
  for (const c of candidates) {
    if (picked.length === limit) break;
    if (!picked.some((p) => p.items === c.items)) picked.push({ ...c, ids: c.items.map((f) => f._id) });
  }

  const combos = picked.map((c, idx) => ({
    rank: idx + 1,
    score: c.score,
    total: c.total,
    savings: Math.round((budget - c.total) * 100) / 100,
    itemCount: c.items.length,
    totalProtein: c.protein,
    totalCalories: c.calories,
    tags: describe(c, preference, budget),
    items: c.items.map(({ _value, ...food }) => food),
  }));

  return {
    combos,
    meta: {
      budget,
      preference,
      preferenceLabel: PREFERENCES[preference]?.label,
      eligibleFoods: pool.length,
      combinationsEvaluated: candidates.length,
    },
  };
}
