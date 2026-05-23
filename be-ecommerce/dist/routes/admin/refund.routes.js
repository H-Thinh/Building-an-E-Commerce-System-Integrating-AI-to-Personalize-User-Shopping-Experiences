"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const refundController_1 = __importDefault(require("../../controllers/refundController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("refund.view"), refundController_1.default.processManualRefund);
router.put("/:id/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("refund.process"), upload_1.uploadImageOrderRefund.single("imageRefund"), refundController_1.default.processManualRefund);
exports.default = router;
