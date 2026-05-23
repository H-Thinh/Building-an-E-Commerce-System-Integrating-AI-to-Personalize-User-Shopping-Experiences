import { Router } from "express";

import orderController from "../../controllers/orderController";

import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/sold-products", verifyToken, orderController.getTotalSoldProducts);
router.get("/count", verifyToken, orderController.getTotalOrders);
router.get("/latest-pending", verifyToken, orderController.getLatestPendingOrders);

router.get("/", verifyToken, checkPermission("order.view"), orderController.getAllOrders);

router.post("/", verifyToken, checkPermission("order.create"), orderController.createOrder);

router.get("/:orderId", verifyToken, checkPermission("order.view"), orderController.getOrderById);

router.patch(
  "/:orderId/confirm-cod-payment",
  verifyToken,
  checkPermission("order.confirm_cod"),
  orderController.confirmCodPaymentAndDelivery,
);

router.patch(
  "/:orderId",
  verifyToken,
  checkPermission("order.update_status"),
  orderController.updateOrderStatusById,
);

router.patch(
  "/:orderId/cancel",
  verifyToken,
  checkPermission("order.cancel"),
  orderController.cancelOrderByAdmin,
);

router.put(
  "/:id",
  verifyToken,
  checkPermission("order.update_status"),
  orderController.updateOrderById,
);

router.delete(
  "/:id",
  verifyToken,
  checkPermission("order.delete"),
  orderController.deleteOrderById,
);

export default router;
