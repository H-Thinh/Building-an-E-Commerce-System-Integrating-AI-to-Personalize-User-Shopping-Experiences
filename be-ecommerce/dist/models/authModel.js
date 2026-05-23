"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const login = async (data) => {
    const existingUser = await PrismaClient_1.default.user.findUnique({
        where: { email: data.email },
        select: {
            id: true,
            name: true,
            email: true,
            password: true,
            avatar: true,
            is_active: true,
            points: true,
            roleId: true,
            role: {
                select: {
                    name_role: true,
                    rolePermissions: {
                        select: { permission: { select: { name: true } } },
                    },
                },
            },
        },
    });
    if (!existingUser) {
        return {
            success: false,
            errors: { email: "Bạn nhập email sai" },
        };
    }
    if (!existingUser.is_active) {
        return {
            success: false,
            errors: { email: "Tài khoản đã bị khóa" },
        };
    }
    const passwordMatch = await bcryptjs_1.default.compare(data.password, existingUser.password);
    if (!passwordMatch) {
        return {
            success: false,
            errors: { password: "Bạn nhập mật khẩu sai" },
        };
    }
    const { password, ...safeUser } = existingUser;
    const isAdmin = safeUser.role?.rolePermissions.length !== 0;
    return {
        success: true,
        id: safeUser.id,
        email: safeUser.email,
        avatar: safeUser.avatar || "",
        username: safeUser.name,
        is_active: safeUser.is_active,
        points: safeUser.points,
        isAdmin,
        role: safeUser.role?.name_role,
        permissions: safeUser.role?.rolePermissions.map((rp) => rp.permission.name),
    };
};
const authModel = { login };
exports.default = authModel;
