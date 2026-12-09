import fs from 'fs';
import path from 'path';
import Food, { CATEGORIES } from '../models/Food.js';
import { UPLOAD_DIR } from '../config/paths.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, parsePagination, toBool } from '../utils/helpers.js';

const SORTS = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  popular: { orderCount: -1 },
  rating: { rating: -1 },
  newest: { createdAt: -1 },
  name: { title: 1 },
};

const NUMERIC = ['price', 'protein', 'calories', 'prepTime', 'rating'];
const BOOLEAN = ['availability', 'isVeg', 'isHealthy', 'featured'];

function buildFoodData(body, file) {
  const data = {};
  ['title', 'description', 'category'].forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  NUMERIC.forEach((k) => {
    if (body[k] !== undefined && body[k] !== '') data[k] = Number(body[k]);
  });
  BOOLEAN.forEach((k) => {
    if (body[k] !== undefined) data[k] = toBool(body[k]);
  });
  if (file) data.image = `/uploads/${file.filename}`;
  else if (body.imageUrl) data.image = body.imageUrl;
  return data;
}

function deleteLocalImage(image) {
  if (!image || !image.startsWith('/uploads/') || image.startsWith('/uploads/seed/')) return;
  const filePath = path.join(UPLOAD_DIR, path.basename(image));
  fs.unlink(filePath, () => {});
}

// GET /api/foods?search=&category=&sort=&veg=&available=&page=&limit=
export const listFoods = asyncHandler(async (req, res) => {
  const { search, category, sort = 'popular', veg, available, featured } = req.query;
  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search.trim().slice(0, 50)), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { category: rx }];
  }
  if (category && category !== 'All') filter.category = category;
  if (veg === 'true') filter.isVeg = true;
  if (veg === 'false') filter.isVeg = false;
  if (available === 'true') filter.availability = true;
  if (featured === 'true') filter.featured = true;

  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 60, maxLimit: 200 });
  const [foods, total] = await Promise.all([
    Food.find(filter)
      .sort({ ...(SORTS[sort] || SORTS.popular), _id: 1 })
      .skip(skip)
      .limit(limit),
    Food.countDocuments(filter),
  ]);
  res.json({ success: true, foods, total, page, pages: Math.ceil(total / limit) || 1 });
});

// GET /api/foods/categories
export const listCategories = asyncHandler(async (_req, res) => {
  const counts = await Food.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  res.json({
    success: true,
    categories: CATEGORIES.map((name) => ({ name, count: map[name] || 0 })),
  });
});

// GET /api/foods/home  → featured + popular in one call
export const homeFeed = asyncHandler(async (_req, res) => {
  const [featured, popular] = await Promise.all([
    Food.find({ featured: true, availability: true }).sort({ rating: -1 }).limit(8),
    Food.find({ availability: true }).sort({ orderCount: -1 }).limit(8),
  ]);
  res.json({ success: true, featured, popular });
});

// GET /api/foods/:id
export const getFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) throw ApiError.notFound('Food item not found');
  const related = await Food.find({ category: food.category, _id: { $ne: food._id } })
    .sort({ orderCount: -1 })
    .limit(4);
  res.json({ success: true, food, related });
});

// POST /api/foods  (admin, multipart/form-data)
export const createFood = asyncHandler(async (req, res) => {
  const food = await Food.create(buildFoodData(req.body, req.file));
  res.status(201).json({ success: true, food, message: 'Food item created' });
});

// PUT /api/foods/:id  (admin)
export const updateFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) throw ApiError.notFound('Food item not found');
  const data = buildFoodData(req.body, req.file);
  const oldImage = food.image;
  Object.assign(food, data);
  await food.save();
  if (data.image && data.image !== oldImage) deleteLocalImage(oldImage);
  res.json({ success: true, food, message: 'Food item updated' });
});

// PATCH /api/foods/:id/availability  (admin)
export const setAvailability = asyncHandler(async (req, res) => {
  const food = await Food.findByIdAndUpdate(
    req.params.id,
    { availability: req.body.availability },
    { new: true }
  );
  if (!food) throw ApiError.notFound('Food item not found');
  res.json({
    success: true,
    food,
    message: `${food.title} marked ${food.availability ? 'available' : 'unavailable'}`,
  });
});

// DELETE /api/foods/:id  (admin)
export const deleteFood = asyncHandler(async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) throw ApiError.notFound('Food item not found');
  deleteLocalImage(food.image);
  res.json({ success: true, message: `${food.title} deleted` });
});
