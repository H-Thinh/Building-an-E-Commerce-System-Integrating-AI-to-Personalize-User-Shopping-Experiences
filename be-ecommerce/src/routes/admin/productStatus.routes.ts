import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import productStatusController from "../../controllers/productStatusController";

const router = Router();

router.get(
  "/",
  verifyToken,
  checkPermission("product_status.view"),
  productStatusController.getAllProductStatuses,
);
router.get(
  "/:id",
  verifyToken,
  checkPermission("product_status.view"),
  productStatusController.getProductStatusById,
);
router.post(
  "/",
  verifyToken,
  checkPermission("product_status.create"),
  productStatusController.createProductStatus,
);
router.put(
  "/:id",
  verifyToken,
  checkPermission("product_status.update"),
  productStatusController.updateProductStatusById,
);
router.delete(
  "/:id",
  verifyToken,
  checkPermission("product_status.delete"),
  productStatusController.deleteProductStatusById,
);

export default router;
