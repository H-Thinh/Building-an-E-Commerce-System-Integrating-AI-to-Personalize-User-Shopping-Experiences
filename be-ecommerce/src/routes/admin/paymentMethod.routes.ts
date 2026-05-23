import { Router } from "express";
import paymentMethodController from "../../controllers/paymentMethodController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("payment.view"), paymentMethodController.getAllPaymentMethods);
router.get("/:id", verifyToken, checkPermission("payment.view"), paymentMethodController.getPaymentMethodById);
router.post("/", verifyToken, checkPermission("payment.view"), paymentMethodController.createPaymentMethod);
router.put("/:id", verifyToken, checkPermission("payment.view"), paymentMethodController.updatePaymentMethodById);
router.patch("/:id/toggle", verifyToken, checkPermission("payment.view"), paymentMethodController.toggleActivePaymentMethod);
router.delete("/:id", verifyToken, checkPermission("payment.view"), paymentMethodController.deletePaymentMethodById);

export default router;
