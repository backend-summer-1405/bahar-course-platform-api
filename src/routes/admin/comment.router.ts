import { Router } from "express";
import { checkAuthentication } from "../../middleware/checkAuthentication.middleware.js";
import { checkAuthorization } from "../../middleware/checkAuthorization.middleware.js";
import { getCourseComments } from "../../controllers/admin/comment/get-course-comments.controller.js";
import { deleteCourseComment } from "../../controllers/admin/comment/delete-course-comment.controller.js";
import { getNewsComments } from "../../controllers/admin/comment/get-news-comments.controller.js";
import { deleteNewsComment } from "../../controllers/admin/comment/delete-news-comment.controller.js";

const adminCommentRouter = Router();

adminCommentRouter.get(
  "/courses",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getCourseComments,
);
adminCommentRouter.delete(
  "/courses/:commentId",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  deleteCourseComment,
);
adminCommentRouter.get(
  "/news",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getNewsComments,
);
adminCommentRouter.delete(
  "/news/:commentId",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  deleteNewsComment,
);
export { adminCommentRouter };