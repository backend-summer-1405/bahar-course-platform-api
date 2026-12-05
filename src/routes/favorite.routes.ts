
import { Router } from "express";
import { checkAuthentication } from "../middleware/checkAuthentication.middleware.js";

import {
  addToFavorites,
  removeFromFavorites,
  getMyFavorites,
} from "../controllers/favorites/favorite.controller.js";
import { validateCourseId, validateFavoritePagination } from "../validator/favorite.validator.js";



const favoriteRouter = Router();

favoriteRouter.post(
  "/:courseId",
  checkAuthentication,
  validateCourseId,
  addToFavorites,
);

favoriteRouter.delete(
  "/:courseId",
  checkAuthentication,
  validateCourseId,
  removeFromFavorites,
);

favoriteRouter.get(
  "/me",
  checkAuthentication,
  validateFavoritePagination,
  getMyFavorites,
);

export { favoriteRouter };
