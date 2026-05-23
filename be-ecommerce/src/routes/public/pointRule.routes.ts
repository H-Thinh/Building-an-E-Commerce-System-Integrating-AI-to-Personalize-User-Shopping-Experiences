import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import pointRuleController from "../../controllers/pointRuleController";

const router = Router();

router.get("/", verifyToken, pointRuleController.getPointRules);

export default router;
