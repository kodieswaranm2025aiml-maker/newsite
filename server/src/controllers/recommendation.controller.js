import Food from '../models/Food.js';
import { PREFERENCES, recommendCombos } from '../services/recommendation.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/recommendations?budget=100&preference=veg&limit=5
export const getRecommendations = asyncHandler(async (req, res) => {
  const { budget, preference = 'any', limit = 5 } = req.query;
  const foods = await Food.find({ availability: true, price: { $lte: budget } })
    .select('title description category price image isVeg isHealthy protein calories rating orderCount availability')
    .lean();

  const result = recommendCombos(foods, { budget, preference, limit });
  res.json({
    success: true,
    ...result,
    message: result.combos.length
      ? `Found ${result.combos.length} combo(s) for ₹${budget}`
      : 'No combinations fit this budget. Try increasing it a little.',
  });
});

// GET /api/recommendations/preferences
export const getPreferences = (_req, res) =>
  res.json({
    success: true,
    preferences: Object.entries(PREFERENCES).map(([key, v]) => ({ key, label: v.label })),
  });
