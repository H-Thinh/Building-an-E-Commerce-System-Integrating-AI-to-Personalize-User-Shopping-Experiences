import prisma from "../PrismaClient";
import RoleType from "../types/RoleType";

const createRole = async (data: RoleType) => {
  return await prisma.$transaction(async (tx) => {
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

const getRoles = async (search?: string, skip = 0, take = 10) => {
  const where = search
    ? {
        OR: [
          { name_role: { contains: search } },
          { description: { contains: search } },
        ],
      }
    : {};

  const [roles, total] = await Promise.all([
    prisma.role.findMany({
      where,
      skip,
      take,
      include: {
        _count: { select: { users: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.count({ where }),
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

const updateRoleById = async (
  id: number,
  data: Partial<RoleType>,
  permissions?: number[],
) => {
  return await prisma.role.update({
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

const deleteRoleById = async (id: number) => {
  return await prisma.role.delete({ where: { id } });
};

const getRoleById = async (id: number) => {
  const role = await prisma.role.findUnique({
    where: { id },
    include: {
      rolePermissions: { select: { permissionId: true } },
    },
  });

  if (!role) return null;

  const { rolePermissions, name_role, ...rest } = role;
  return {
    ...rest,
    name: name_role,
    permissions: rolePermissions.map((per) => per.permissionId),
  };
};

const checkName = async (name: string) => {
  const existingName = await prisma.role.findFirst({
    where: { name_role: name },
  });

  return !!existingName;
};

const checkNameExcludeId = async (name: string, id: number) => {
  const existingName = await prisma.role.findFirst({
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

export default roleModel;
