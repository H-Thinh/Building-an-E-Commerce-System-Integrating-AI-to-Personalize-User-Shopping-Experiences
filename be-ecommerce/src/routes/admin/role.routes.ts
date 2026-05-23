import { Router } from "express";
import roleController from "../../controllers/roleController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("role.view"), roleController.getRoles);
router.get("/:roleId", verifyToken, checkPermission("role.view"), roleController.getRoleById);
router.post("/", verifyToken, checkPermission("role.create"), roleController.createRole);
router.put("/:roleId", verifyToken, checkPermission("role.update"), roleController.updateRoleById);
router.delete("/:roleId", verifyToken, checkPermission("role.delete"), roleController.deleteRoleById);

export default router;
