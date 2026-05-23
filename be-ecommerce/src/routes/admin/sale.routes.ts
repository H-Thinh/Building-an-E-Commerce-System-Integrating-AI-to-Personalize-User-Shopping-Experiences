import { Router } from "express";
import saleController from "../../controllers/saleController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("sale.view"), saleController.getAllSales);

router.get("/active", verifyToken, saleController.getActiveSales);

router.get("/:id", verifyToken, checkPermission("sale.view"), saleController.getSaleById);

router.post("/", verifyToken, checkPermission("sale.create"), saleController.createSale);

router.put("/:id", verifyToken, checkPermission("sale.update"), saleController.updateSaleById);

router.patch("/:id/active", verifyToken, checkPermission("sale.toggle_active"), saleController.toggleSaleActive);

router.delete("/:id", verifyToken, checkPermission("sale.delete"), saleController.deleteSaleById);

export default router;
