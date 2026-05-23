import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import pointRuleController from "../../controllers/pointRuleController";

const router = Router();

router.get(
  "/",
  verifyToken,
  checkPermission("point.view"),
  pointRuleController.getPointRules,
);
router.get(
  "/:id",
  verifyToken,
  checkPermission("point.view"),
  pointRuleController.getPointRuleById,
);
router.post(
  "/",
  verifyToken,
  checkPermission("point.create"),
  pointRuleController.createPointRule,
);
router.put(
  "/:id",
  verifyToken,
  checkPermission("point.update"),
  pointRuleController.updatePointRuleById,
);
router.delete(
  "/:id",
  verifyToken,
  checkPermission("point.delete"),
  pointRuleController.deletePointRuleById,
);
router.patch(
  "/:id/toggle",
  verifyToken,
  checkPermission("point.update"),
  pointRuleController.toggleActivePointRule,
);

export default router;
