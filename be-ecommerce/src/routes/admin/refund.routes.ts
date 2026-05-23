import { Router } from "express";
import refundController from "../../controllers/refundController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import { uploadImageOrderRefund } from "../../middlewares/upload";

const router = Router();

router.get("/", verifyToken, checkPermission("refund.view"), refundController.processManualRefund);

router.put(
  "/:id/",
  verifyToken,
  checkPermission("refund.process"),
  uploadImageOrderRefund.single("imageRefund"),
  refundController.processManualRefund,
);

export default router;
