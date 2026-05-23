import express from "express";
import dailyReportController from "../../controllers/dailyReportController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";

const router = express.Router();

router.get("/day", verifyToken, checkPermission("report.view"), dailyReportController.getDailyReportsByDay);
router.get("/month", verifyToken, checkPermission("report.view"), dailyReportController.getDailyReportsByMonth);
router.get("/year", verifyToken, checkPermission("report.view"), dailyReportController.getRevenueByYear);
router.post("/", verifyToken, checkPermission("report.generate"), dailyReportController.generateYesterdayReport);

export default router;
