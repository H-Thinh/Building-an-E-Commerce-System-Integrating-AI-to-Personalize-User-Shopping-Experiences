"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
const createUser = async (data) => await PrismaClient_1.default.user.create({
    data,
    select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        points: true,
        avatar: true,
        roleId: true,
        is_active: true,
        is_verifyEmail: true,
        createdAt: true,
        updatedAt: true,
    },
});
const getAllUsers = async (search, skip = 0, take = 10) => {
    const where = {
        role: { name_role: "User" }, // Only customers
        ...(search && { name: { contains: search } }),
    };
    const [users, total] = await Promise.all([
        PrismaClient_1.default.user.findMany({
            where,
            skip,
            take,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                points: true,
                avatar: true,
                is_active: true,
                is_verifyEmail: true,
                createdAt: true,
                updatedAt: true,
                _count: { select: { orders: true } },
            },
            orderBy: { createdAt: "desc" },
        }),
        PrismaClient_1.default.user.count({ where }),
    ]);
    return {
        data: users.map(({ _count, is_active, ...rest }) => ({
            ...rest,
            countOrder: _count.orders,
            isActive: is_active,
        })),
        total,
    };
};
const getAllAdmins = async (search, skip = 0, take = 10) => {
    const where = {
        role: {
            name_role: {
                notIn: ["Admin", "User"],
            },
        },
        ...(search && { name: { contains: search } }),
    };
    const [admins, total] = await Promise.all([
        PrismaClient_1.default.user.findMany({
            where,
            skip,
            take,
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                avatar: true,
                is_active: true,
                createdAt: true,
                updatedAt: true,
                role: { select: { name_role: true } },
            },
        }),
        PrismaClient_1.default.user.count({ where }),
    ]);
    return {
        data: admins.map(({ role, is_active, ...rest }) => ({
            ...rest,
            nameRole: role?.name_role,
            isActive: is_active,
        })),
        total,
    };
};
const getUserById = async (id) => await PrismaClient_1.default.user.findUnique({
    where: { id },
    select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        points: true,
        avatar: true,
        roleId: true,
        is_active: true,
        pointHistory: true,
        is_verifyEmail: true,
        role: {
            select: {
                id: true,
                name_role: true,
            },
        },
    },
});
const getUserByEmail = async (email) => await PrismaClient_1.default.user.findUnique({
    where: { email },
    select: {
        id: true,
        name: true,
        email: true,
        password: true,
        phone: true,
        address: true,
        points: true,
        avatar: true,
        roleId: true,
        is_active: true,
        is_verifyEmail: true,
        createdAt: true,
        updatedAt: true,
    },
});
const getUserByName = async (name) => await PrismaClient_1.default.user.findFirst({
    where: { name },
    select: {
        id: true,
        name: true,
        email: true,
        password: true,
        phone: true,
        address: true,
        points: true,
        avatar: true,
        roleId: true,
        is_active: true,
        is_verifyEmail: true,
        createdAt: true,
        updatedAt: true,
    },
});
const updateUserById = async (id, data) => {
    return await PrismaClient_1.default.$transaction(async (tx) => {
        const incrementPoints = Number(data.points) ? Number(data.points) : 0;
        const user = await tx.user.update({
            where: { id },
            data: {
                address: data.address,
                avatar: data.avatar,
                email: data.email,
                name: data.name,
                phone: data.phone,
                roleId: data.roleId,
                ...(incrementPoints !== 0 && {
                    points: { increment: incrementPoints },
                }),
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                address: true,
                points: true,
                avatar: true,
                roleId: true,
            },
        });
        const shouldLogPoints = data.type && incrementPoints !== 0;
        if (shouldLogPoints) {
            await tx.pointHistory.create({
                data: {
                    points: incrementPoints,
                    type: data.type,
                    description: data.description,
                    userId: user.id,
                },
            });
        }
        return user;
    });
};
const deleteUserById = async (id) => await PrismaClient_1.default.user.delete({
    where: { id },
});
const updateUserPoints = async (id, points) => await PrismaClient_1.default.user.update({
    where: { id },
    data: {
        points: { increment: points },
    },
    select: {
        id: true,
        name: true,
        points: true,
    },
});
const checkNameExcludeId = async (name, id) => await PrismaClient_1.default.user.findFirst({ where: { name, NOT: { id } } });
const checkEmailExcludeId = async (email, id) => await PrismaClient_1.default.user.findFirst({ where: { email, NOT: { id } } });
const searchUser = async (nameUser) => await PrismaClient_1.default.user.findMany({
    where: { name: { contains: nameUser } },
    select: {
        id: true,
        name: true,
        email: true,
        password: true,
        phone: true,
        address: true,
        points: true,
        avatar: true,
        roleId: true,
        is_active: true,
        is_verifyEmail: true,
        createdAt: true,
        updatedAt: true,
    },
});
const getTotalUsers = async (startDate, endDate) => {
    const result = await PrismaClient_1.default.user.aggregate({
        _count: true,
        where: {
            roleId: null, // Only count customers
            createdAt: {
                gte: startDate,
                lte: endDate,
            },
        },
    });
    return result._count;
};
const verifyUserEmail = async (id) => await PrismaClient_1.default.user.update({
    where: { id },
    data: { is_verifyEmail: true },
});
const toggleUserActive = async (id, isActive) => {
    return await PrismaClient_1.default.user.update({
        where: { id },
        data: { is_active: isActive },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
};
const userModel = {
    createUser,
    searchUser,
    getAllUsers,
    getAllAdmins,
    getUserById,
    getTotalUsers,
    getUserByName,
    getUserByEmail,
    updateUserById,
    deleteUserById,
    verifyUserEmail,
    toggleUserActive,
    updateUserPoints,
    checkNameExcludeId,
    checkEmailExcludeId,
};
exports.default = userModel;
