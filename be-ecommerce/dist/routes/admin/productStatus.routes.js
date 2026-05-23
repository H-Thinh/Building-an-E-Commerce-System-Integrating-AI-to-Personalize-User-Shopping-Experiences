"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const productStatusController_1 = __importDefault(require("../../controllers/productStatusController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("product_status.view"), productStatusController_1.default.getAllProductStatuses);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("product_status.view"), productStatusController_1.default.getProductStatusById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("product_status.create"), productStatusController_1.default.createProductStatus);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("product_status.update"), productStatusController_1.default.updateProductStatusById);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("product_status.delete"), productStatusController_1.default.deleteProductStatusById);
exports.default = router;
