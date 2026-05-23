"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const roleController_1 = __importDefault(require("../../controllers/roleController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("role.view"), roleController_1.default.getRoles);
router.get("/:roleId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("role.view"), roleController_1.default.getRoleById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("role.create"), roleController_1.default.createRole);
router.put("/:roleId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("role.update"), roleController_1.default.updateRoleById);
router.delete("/:roleId", verifyToken_1.default, (0, checkPermission_1.checkPermission)("role.delete"), roleController_1.default.deleteRoleById);
exports.default = router;
