
import type { RequestHandler } from "express";
import { param, query, validationResult } from "express-validator";
import { customError } from "../utils/customError.js";

const handleValidationErrors: RequestHandler = (
  request,
  response,
  next,
) => {
  const errors = validationResult(request);

  if (!errors.isEmpty()) {
    return next(
      customError(errors.array()[0]?.msg ?? "Validation failed", 400),
    );
  }

  return next();
};

const validateCourseId = [
  param("courseId")
    .isUUID()
    .withMessage("Invalid course ID"),

  handleValidationErrors,
];

const validateNewsId = [
  param("newsId")
    .isUUID()
    .withMessage("Invalid news ID"),

  handleValidationErrors,
];

const validateFavoritePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  handleValidationErrors,
];

export {
  validateCourseId,
  validateNewsId,
  validateFavoritePagination,
};
