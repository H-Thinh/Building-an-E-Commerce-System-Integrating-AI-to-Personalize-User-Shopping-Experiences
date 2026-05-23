import { Router } from "express";
import paymentController from "../../controllers/paymentController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/revenue", verifyToken, checkPermission("payment.view_revenue"), paymentController.getRevenue);

router.patch(
  "/:id/cod-confirm/:adminId",
  verifyToken,
  checkPermission("order.confirm_cod"),
  paymentController.confirmCodPaymentReceived,
);

export default router;
