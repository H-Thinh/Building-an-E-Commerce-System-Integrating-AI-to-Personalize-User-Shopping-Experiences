"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const orderStatusController_1 = __importDefault(require("../../controllers/orderStatusController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("order_status.view"), orderStatusController_1.default.getAllOrderStatuses);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("order_status.view"), orderStatusController_1.default.getOrderStatusById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("order_status.create"), orderStatusController_1.default.createOrderStatus);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("order_status.update"), orderStatusController_1.default.updateOrderStatusById);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("order_status.delete"), orderStatusController_1.default.deleteOrderStatusById);
exports.default = router;
