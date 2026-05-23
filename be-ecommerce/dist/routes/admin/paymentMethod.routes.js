"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const paymentMethodController_1 = __importDefault(require("../../controllers/paymentMethodController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.getAllPaymentMethods);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.getPaymentMethodById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.createPaymentMethod);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.updatePaymentMethodById);
router.patch("/:id/toggle", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.toggleActivePaymentMethod);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("payment.view"), paymentMethodController_1.default.deletePaymentMethodById);
exports.default = router;
