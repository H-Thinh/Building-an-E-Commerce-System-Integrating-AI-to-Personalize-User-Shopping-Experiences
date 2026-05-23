"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const colorController_1 = __importDefault(require("../../controllers/colorController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("color.view"), colorController_1.default.getColors);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("color.create"), colorController_1.default.createColor);
router.put("/:colorId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("color.update"), colorController_1.default.updateColorById);
router.delete("/:colorId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("color.delete"), colorController_1.default.deleteColorById);
exports.default = router;
