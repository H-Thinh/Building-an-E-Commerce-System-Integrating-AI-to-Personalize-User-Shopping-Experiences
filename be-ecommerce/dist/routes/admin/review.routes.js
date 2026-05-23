"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const reviewController_1 = __importDefault(require("../../controllers/reviewController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.view"), reviewController_1.default.getAllReviews);
router.get("/pending", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.view"), reviewController_1.default.getPendingReviews);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.view"), reviewController_1.default.getReviewById);
router.patch("/:id/moderate", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.moderate"), reviewController_1.default.moderateReview);
router.patch("/:id/reply", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.reply"), reviewController_1.default.replyToReview);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("review.delete"), reviewController_1.default.deleteReviewById);
exports.default = router;
