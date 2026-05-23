import { Router } from "express";
import colorController from "../../controllers/colorController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("color.view"), colorController.getColors);
router.post("/", verifyToken, checkPermission("color.create"), colorController.createColor);
router.put("/:colorId", verifyToken, checkPermission("color.update"), colorController.updateColorById);
router.delete("/:colorId", verifyToken, checkPermission("color.delete"), colorController.deleteColorById);

export default router;
