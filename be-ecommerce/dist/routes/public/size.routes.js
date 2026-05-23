"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sizeController_1 = __importDefault(require("../../controllers/sizeController"));
const router = (0, express_1.Router)();
router.get("/", sizeController_1.default.getSizes);
exports.default = router;
