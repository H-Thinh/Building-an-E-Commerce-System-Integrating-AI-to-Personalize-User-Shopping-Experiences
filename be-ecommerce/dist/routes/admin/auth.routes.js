"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = __importDefault(require("../../controllers/authController"));
const verifyToken_1 = __importDefault(require("../../middlewares/verifyToken"));
const passport_config_1 = __importDefault(require("../../config/passport.config"));
const router = (0, express_1.Router)();
router.post("/login", authController_1.default.login);
router.post("/logout", authController_1.default.logout);
router.get("/me", verifyToken_1.default, authController_1.default.getInfo);
router.get("/google", passport_config_1.default.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
}));
router.get("/google/callback", passport_config_1.default.authenticate("google", {
    failureRedirect: `${process.env.CLIENT_URL}/login?error=google_failed`,
    session: false,
}), authController_1.default.googleAdminCallback);
exports.default = router;
