import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import sizeController from "../../controllers/sizeController";

const router = Router();

router.get("/", verifyToken, checkPermission("size.view"), sizeController.getSizes);
router.post("/", verifyToken, checkPermission("size.create"), sizeController.createSize);
router.put("/:sizeId", verifyToken, checkPermission("size.update"), sizeController.updateSizeById);
router.delete("/:sizeId", verifyToken, checkPermission("size.delete"), sizeController.deleteSizeById);

export default router;
