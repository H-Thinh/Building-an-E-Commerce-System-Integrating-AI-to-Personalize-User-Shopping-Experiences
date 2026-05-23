import { Router } from "express";
import permissionController from "../../controllers/permissionController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("permission.view"), permissionController.getPermissions);
router.get("/:permissionId", verifyToken, checkPermission("permission.view"), permissionController.getPermissionById);
router.post("/", verifyToken, checkPermission("permission.create"), permissionController.createPermission);
router.put("/:permissionId", verifyToken, checkPermission("permission.update"), permissionController.updatePermissionById);
router.delete("/:permissionId", verifyToken, checkPermission("permission.delete"), permissionController.deletePermissionById);

export default router;
