"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = __importDefault(require("../../controllers/adminController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const checkPermission_1 = require("../../middlewares/checkPermission");
const upload_1 = require("../../middlewares/upload");
const router = (0, express_1.Router)();
// ── Nhân viên (employee) ──────────────────────────────────────
router.get("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.view"), adminController_1.default.getAccounts);
router.post("/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.create"), adminController_1.default.createAccount);
router.put("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.update"), upload_1.uploadAvatarAccount.single("avatarAccount"), adminController_1.default.updateAccountById);
router.delete("/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.delete"), adminController_1.default.deleteAccountById);
router.patch("/:id/active", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.toggle_active"), adminController_1.default.toggleAccountActive);
// ── Khách hàng (customer) ─────────────────────────────────────
router.get("/users/search", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.view"), adminController_1.default.searchUser);
router.get("/users/count", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.view"), adminController_1.default.getTotalUsers);
router.get("/users/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.view"), adminController_1.default.getAllUsers);
router.get("/users/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.view"), adminController_1.default.getUserById);
router.post("/users/", verifyToken_1.default, (0, checkPermission_1.checkPermission)("employee.create"), upload_1.uploadAvatarUser.single("avatarUser"), adminController_1.default.createUser);
router.put("/users/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.update"), upload_1.uploadAvatarUser.single("avatarUser"), adminController_1.default.updateUserById);
router.patch("/users/:id/active", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.toggle_active"), adminController_1.default.toggleUserActive);
router.delete("/users/:id", verifyToken_1.default, (0, checkPermission_1.checkPermission)("customer.delete"), adminController_1.default.deleteUserById);
exports.default = router;
