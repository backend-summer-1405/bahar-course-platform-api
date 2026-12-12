import { Router } from "express";
import { checkAuthentication } from "../../middleware/checkAuthentication.middleware.js";
import { checkAuthorization } from "../../middleware/checkAuthorization.middleware.js";
import { getCourseComments } from "../../controllers/admin/comment/get-course-comments.controller.js";

const adminCommentRouter = Router();

adminCommentRouter.get(
  "/courses",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getCourseComments,
);

export { adminCommentRouter };