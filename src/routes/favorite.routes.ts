
import { Router } from "express";
import { checkAuthentication } from "../middleware/checkAuthentication.middleware.js";

import {
  addCourseToFavorites,
  removeCourseFromFavorites,
  getMyFavoriteCourses,
  addNewsToFavorites,
  removeNewsFromFavorites,
  getMyFavoriteNews,
} from "../controllers/favorites/favorite.controller.js";
import { validateCourseId, validateFavoritePagination, validateNewsId } from "../validator/favorite.validator.js";



const favoriteRouter = Router();

// Course Favorites
favoriteRouter.post(
  "/courses/:courseId",
  checkAuthentication,
  validateCourseId,
  addCourseToFavorites,
);

favoriteRouter.delete(
  "/courses/:courseId",
  checkAuthentication,
  validateCourseId,
  removeCourseFromFavorites,
);

favoriteRouter.get(
  "/courses/me",
  checkAuthentication,
  validateFavoritePagination,
  getMyFavoriteCourses,
);

// News Favorites
favoriteRouter.post(
  "/news/:newsId",
  checkAuthentication,
  validateNewsId,
  addNewsToFavorites,
);

favoriteRouter.delete(
  "/news/:newsId",
  checkAuthentication,
  validateNewsId,
  removeNewsFromFavorites,
);

favoriteRouter.get(
  "/news/me",
  checkAuthentication,
  validateFavoritePagination,
  getMyFavoriteNews,
);

export { favoriteRouter };
