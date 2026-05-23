"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const permissionController_1 = __importDefault(require("../../controllers/permissionController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("permission.view"), permissionController_1.default.getPermissions);
router.get("/:permissionId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("permission.view"), permissionController_1.default.getPermissionById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("permission.create"), permissionController_1.default.createPermission);
router.put("/:permissionId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("permission.update"), permissionController_1.default.updatePermissionById);
router.delete("/:permissionId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("permission.delete"), permissionController_1.default.deletePermissionById);
exports.default = router;
