import prisma from "../PrismaClient";
import bcrypt from "bcryptjs";

type LoginResponse =
  | {
      success: false;
      errors: { email?: string; password?: string };
    }
  | {
      success: true;
      id: number;
      username: string;
      email: string;
      avatar: string;
      is_active: boolean;
      points: number;
      isAdmin: boolean;
      role?: string;
      permissions?: string[];
    };

const login = async (data: {
  email: string;
  password: string;
}): Promise<LoginResponse> => {
  const existingUser = await prisma.user.findUnique({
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

  const passwordMatch = await bcrypt.compare(
    data.password,
    existingUser.password,
  );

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

export default authModel;
