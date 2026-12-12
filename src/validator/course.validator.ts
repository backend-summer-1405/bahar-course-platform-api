
import { body } from "express-validator";

const categoryIdsValidator = (value: string) => {
  let ids;

  try {
    ids = JSON.parse(value);
  } catch {
    throw new Error("Category IDs must be a valid JSON array");
  }

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (
    !Array.isArray(ids) ||
    !ids.every(
      (id: unknown) =>
        typeof id === "string" && uuidRegex.test(id),
    )
  ) {
    throw new Error("Category IDs must be an array of valid UUIDs");
  }

  return true;
};

const createCourseValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Course title is required")
    .isString()
    .withMessage("Course title must be a string"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Course description is required")
    .isString()
    .withMessage("Course description must be a string"),

  body("price")
    .notEmpty()
    .withMessage("Course price is required")
    .isDecimal({ decimal_digits: "0,2" })
    .withMessage("Course price must be a valid non-negative decimal")
    .custom((value) => {
      if (Number(value) < 0) {
        throw new Error("Course price cannot be negative");
      }

      return true;
    }),

  body("image")
    .optional({ nullable: true })
    .isString()
    .withMessage("Course image must be a string"),

  body("categoryIds")
    .optional()
    .custom(categoryIdsValidator),

  body("teacherId")
    .optional()
    .isUUID()
    .withMessage("Teacher ID must be a valid UUID"),
];

const updateCourseValidator = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number")
    .custom((value) => {
      if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
        throw new Error("Price can have at most 2 decimal places");
      }

      return true;
    }),

  body("categoryIds")
    .optional()
    .custom(categoryIdsValidator),
];

export { createCourseValidator, updateCourseValidator };
