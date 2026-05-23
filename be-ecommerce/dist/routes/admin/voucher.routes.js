"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const voucherController_1 = __importDefault(require("../../controllers/voucherController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.view"), voucherController_1.default.getVouchers);
router.get("/code/:code", verifyToken_1.default, voucherController_1.default.getVoucherByCode);
router.get("/:voucherId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.view"), voucherController_1.default.getVoucherById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.create"), voucherController_1.default.createVoucher);
router.put("/:voucherId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.update"), voucherController_1.default.updateVoucherById);
router.patch("/:voucherId/active", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.toggle_active"), voucherController_1.default.toggleVoucherActive);
router.delete("/:voucherId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("voucher.delete"), voucherController_1.default.deleteVoucherById);
exports.default = router;
