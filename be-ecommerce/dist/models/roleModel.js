"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
const createRole = async (data) => {
    return await PrismaClient_1.default.$transaction(async (tx) => {
        const role = await tx.role.create({
            data: {
                name_role: data.name_role,
                description: data.description,
            },
        });
        const permissions = await tx.permission.findMany({
            where: {
                id: { in: data.permissions },
            },
            select: { id: true, name: true, groupId: true },
        });
        await tx.rolePermission.createMany({
            data: permissions.map((p) => ({
                roleId: role.id,
                permissionId: p.id,
            })),
        });
        return { ...role, permissions: permissions.map((per) => per.name) };
    });
};
const getRoles = async (search, skip = 0, take = 10) => {
    const where = search
        ? {
            OR: [
                { name_role: { contains: search } },
                { description: { contains: search } },
            ],
        }
        : {};
    const [roles, total] = await Promise.all([
        PrismaClient_1.default.role.findMany({
            where,
            skip,
            take,
            include: {
                _count: { select: { users: true } },
            },
            orderBy: { createdAt: "desc" },
        }),
        PrismaClient_1.default.role.count({ where }),
    ]);
    return {
        data: roles.map(({ _count, name_role, ...rest }) => ({
            ...rest,
            name: name_role,
            roleCount: _count.users,
        })),
        total,
    };
};
const updateRoleById = async (id, data, permissions) => {
    return await PrismaClient_1.default.role.update({
        where: { id },
        data: {
            ...data,
            ...(permissions !== undefined && {
                rolePermissions: {
                    deleteMany: {},
                    create: permissions.map((permissionId) => ({
                        permission: { connect: { id: permissionId } },
                    })),
                },
            }),
        },
    });
};
const deleteRoleById = async (id) => {
    return await PrismaClient_1.default.role.delete({ where: { id } });
};
const getRoleById = async (id) => {
    const role = await PrismaClient_1.default.role.findUnique({
        where: { id },
        include: {
            rolePermissions: { select: { permissionId: true } },
        },
    });
    if (!role)
        return null;
    const { rolePermissions, name_role, ...rest } = role;
    return {
        ...rest,
        name: name_role,
        permissions: rolePermissions.map((per) => per.permissionId),
    };
};
const checkName = async (name) => {
    const existingName = await PrismaClient_1.default.role.findFirst({
        where: { name_role: name },
    });
    return !!existingName;
};
const checkNameExcludeId = async (name, id) => {
    const existingName = await PrismaClient_1.default.role.findFirst({
        where: { name_role: name, NOT: { id } },
    });
    return !!existingName;
};
const roleModel = {
    getRoles,
    checkName,
    createRole,
    getRoleById,
    updateRoleById,
    deleteRoleById,
    checkNameExcludeId,
};
exports.default = roleModel;
