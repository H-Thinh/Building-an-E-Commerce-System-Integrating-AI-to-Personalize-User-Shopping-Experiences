"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const saleController_1 = __importDefault(require("../../controllers/saleController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.view"), saleController_1.default.getAllSales);
router.get("/active", verifyToken_1.default, saleController_1.default.getActiveSales);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.view"), saleController_1.default.getSaleById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.create"), saleController_1.default.createSale);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.update"), saleController_1.default.updateSaleById);
router.patch("/:id/active", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.toggle_active"), saleController_1.default.toggleSaleActive);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("sale.delete"), saleController_1.default.deleteSaleById);
exports.default = router;
