"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const returnController_1 = __importDefault(require("../../controllers/returnController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("return.view"), returnController_1.default.approveReturnByAdminId);
router.put("/:returnId/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("return.approve"), returnController_1.default.approveReturnByAdminId);
exports.default = router;
