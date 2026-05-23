"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const sizeController_1 = __importDefault(require("../../controllers/sizeController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("size.view"), sizeController_1.default.getSizes);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("size.create"), sizeController_1.default.createSize);
router.put("/:sizeId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("size.update"), sizeController_1.default.updateSizeById);
router.delete("/:sizeId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("size.delete"), sizeController_1.default.deleteSizeById);
exports.default = router;
