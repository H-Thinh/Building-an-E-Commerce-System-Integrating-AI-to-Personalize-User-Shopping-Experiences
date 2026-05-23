import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import reviewController from "../../controllers/reviewController";

const router = Router();

router.get(
  "/",
  verifyToken,
  checkPermission("review.view"),
  reviewController.getAllReviews,
);
router.get(
  "/pending",
  verifyToken,
  checkPermission("review.view"),
  reviewController.getPendingReviews,
);
router.get(
  "/:id",
  verifyToken,
  checkPermission("review.view"),
  reviewController.getReviewById,
);
router.patch(
  "/:id/moderate",
  verifyToken,
  checkPermission("review.moderate"),
  reviewController.moderateReview,
);
router.patch(
  "/:id/reply",
  verifyToken,
  checkPermission("review.reply"),
  reviewController.replyToReview,
);
router.delete(
  "/:id",
  verifyToken,
  checkPermission("review.delete"),
  reviewController.deleteReviewById,
);

export default router;
