import { Router } from "express";
import permissionGroupController from "../../controllers/permissionGroupController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/", verifyToken, checkPermission("permission.view"), permissionGroupController.getPermissionGroups);
router.get("/:id", verifyToken, checkPermission("permission.view"), permissionGroupController.getPermissionGroupById);
router.post("/", verifyToken, checkPermission("permission.create"), permissionGroupController.createPermissionGroup);
router.put("/:id", verifyToken, checkPermission("permission.update"), permissionGroupController.updatePermissionGroupById);
router.delete("/:id", verifyToken, checkPermission("permission.delete"), permissionGroupController.deletePermissionGroupById);

export default router;
