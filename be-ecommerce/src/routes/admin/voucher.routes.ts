import { Router } from "express";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import voucherController from "../../controllers/voucherController";

const router = Router();

router.get(
  "/",
  verifyToken,
  checkPermission("voucher.view"),
  voucherController.getVouchers,
);

router.get("/code/:code", verifyToken, voucherController.getVoucherByCode);

router.get(
  "/:voucherId",
  verifyToken,
  checkPermission("voucher.view"),
  voucherController.getVoucherById,
);

router.post(
  "/",
  verifyToken,
  checkPermission("voucher.create"),
  voucherController.createVoucher,
);

router.put(
  "/:voucherId",
  verifyToken,
  checkPermission("voucher.update"),
  voucherController.updateVoucherById,
);

router.patch(
  "/:voucherId/active",
  verifyToken,
  checkPermission("voucher.toggle_active"),
  voucherController.toggleVoucherActive,
);

router.delete(
  "/:voucherId",
  verifyToken,
  checkPermission("voucher.delete"),
  voucherController.deleteVoucherById,
);

export default router;
