"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const pointRuleController_1 = __importDefault(require("../../controllers/pointRuleController"));
const router = (0, express_1.Router)();
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.view"), pointRuleController_1.default.getPointRules);
router.get("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.view"), pointRuleController_1.default.getPointRuleById);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.create"), pointRuleController_1.default.createPointRule);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.update"), pointRuleController_1.default.updatePointRuleById);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.delete"), pointRuleController_1.default.deletePointRuleById);
router.patch("/:id/toggle", verifyToken_1.default, (0, checkPermission_1.checkPermission)("point.update"), pointRuleController_1.default.toggleActivePointRule);
exports.default = router;
