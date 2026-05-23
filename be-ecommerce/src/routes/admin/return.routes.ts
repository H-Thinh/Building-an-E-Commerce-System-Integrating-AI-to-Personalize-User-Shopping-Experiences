import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import returnController from "../../controllers/returnController";

const router = Router();

router.get("/", verifyToken, checkPermission("return.view"), returnController.approveReturnByAdminId);

router.put(
  "/:returnId/",
  verifyToken,
  checkPermission("return.approve"),
  returnController.approveReturnByAdminId,
);

export default router;
