import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

// validate([...rules]) -> runs express-validator chains then reports the first error
export const validate = (rules) => [
  ...rules,
  (req, _res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
    next(ApiError.badRequest(errors[0].message, errors));
  },
];
