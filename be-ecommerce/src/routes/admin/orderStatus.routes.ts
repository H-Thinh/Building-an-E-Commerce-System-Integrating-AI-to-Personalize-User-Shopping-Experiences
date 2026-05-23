import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import orderStatusController from "../../controllers/orderStatusController";

const router = Router();

router.get("/", verifyToken, checkPermission("order_status.view"), orderStatusController.getAllOrderStatuses);
router.get("/:id", verifyToken, checkPermission("order_status.view"), orderStatusController.getOrderStatusById);
router.post("/", verifyToken, checkPermission("order_status.create"), orderStatusController.createOrderStatus);
router.put("/:id", verifyToken, checkPermission("order_status.update"), orderStatusController.updateOrderStatusById);
router.delete("/:id", verifyToken, checkPermission("order_status.delete"), orderStatusController.deleteOrderStatusById);

export default router;
