import { Request, Response } from "express";
import authModel from "../models/authModel";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../types/express.d";
import userModel from "../models/userModel";

function createJWT(
  userId: number,
  username: string,
  email: string,
  avatar: string,
  points: number,
  isAdmin: boolean,
  role?: string,
  permissions?: string[],
) {
  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }

  const payload = {
    userId,
    username,
    email,
    avatar,
    points,
    isAdmin,
    ...(isAdmin && { role, permissions }),
  };

  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: "10h",
  });
  return token;
}

const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        message: "Email và mật khẩu là bắt buộc",
      });
    }

    const checkLogin = await authModel.login({ email, password });

    if (!checkLogin.success) {
      return res.status(401).json(checkLogin.errors);
    }

    const token = createJWT(
      checkLogin.id,
      checkLogin.username,
      checkLogin.email,
      checkLogin.avatar,
      checkLogin.points,
      checkLogin.isAdmin,
      checkLogin.role,
      checkLogin.permissions,
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Đăng nhập thành công",
      data: checkLogin,
      type: "success",
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Lỗi server",
    });
  }
};

const logout = (req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  });

  return res
    .status(200)
    .json({ message: "Đăng xuất thành công", type: "success" });
};

const getInfo = async (req: Request, res: Response) => {
  try {
    const user = (req as AuthenticatedRequest).user!;

    res.status(200).json({
      message: "Lấy thông tin thành công",
      data: user,
      type: "success",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server", type: "error" });
  }
};

const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      return res
        .status(400)
        .json({ message: "Token không hợp lệ", type: "error" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as jwt.JwtPayload;

    const user = await userModel.getUserById(decoded.userId);

    if (!user) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng", type: "error" });
    }

    if (user.is_verifyEmail) {
      return res
        .status(400)
        .json({ message: "Email đã được xác minh trước đó", type: "error" });
    }

    await userModel.verifyUserEmail(decoded.userId);

    return res
      .status(200)
      .json({ message: "Xác minh email thành công", type: "success" });
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res
        .status(400)
        .json({ message: "Link xác minh đã hết hạn", type: "error" });
    }
    return res
      .status(400)
      .json({ message: "Token không hợp lệ", type: "error" });
  }
};

const googleCallback = (req: Request, res: Response) => {
  try {
    console.log("🔍 Google Callback - Start");
    // Passport returns Prisma User, need to cast
    const prismaUser = (req as any).user as any;

    console.log(
      "🔍 Google Callback - User:",
      prismaUser ? "Found" : "Not found",
    );

    if (!prismaUser) {
      console.error("❌ Google Callback - No user in request");
      return res.redirect(
        `${process.env.CLIENT_URL}/login?error=google_failed`,
      );
    }

    console.log("🔍 Google Callback - Creating JWT for user:", prismaUser.id);

    const token = createJWT(
      prismaUser.id,
      prismaUser.name,
      prismaUser.email,
      prismaUser.avatar ?? "",
      prismaUser.points,
      !!prismaUser.roleId,
    );

    console.log("✅ Google Callback - JWT created");

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 60 * 1000,
    });

    const params = new URLSearchParams({
      id: String(prismaUser.id),
      username: prismaUser.name,
      avatar: prismaUser.avatar ?? "",
      points: String(prismaUser.points),
      email: prismaUser.email,
    });

    const redirectUrl = `${process.env.CLIENT_URL}/login/callback?${params.toString()}`;
    console.log("✅ Google Callback - Redirecting to:", redirectUrl);

    return res.redirect(redirectUrl);
  } catch (error) {
    console.error("❌ Google callback error:", error);
    return res.redirect(`${process.env.CLIENT_URL}/login?error=server_error`);
  }
};

const googleRegisterCallback = (req: Request, res: Response) => {
  try {
    const prismaUser = (req as any).user as any;

    if (!prismaUser) {
      return res.redirect(
        `${process.env.CLIENT_URL}/register?error=google_failed`,
      );
    }

    const token = createJWT(
      prismaUser.id,
      prismaUser.name,
      prismaUser.email,
      prismaUser.avatar ?? "",
      prismaUser.points,
      !!prismaUser.roleId,
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 60 * 1000,
    });

    const params = new URLSearchParams({
      id: String(prismaUser.id),
      username: prismaUser.name,
      avatar: prismaUser.avatar ?? "",
      points: String(prismaUser.points),
      email: prismaUser.email,
      message: "register_success",
    });

    return res.redirect(
      `${process.env.CLIENT_URL}/register/success?${params.toString()}`,
    );
  } catch (error) {
    console.error("Google register callback error:", error);
    return res.redirect(
      `${process.env.CLIENT_URL}/register?error=server_error`,
    );
  }
};

const googleAdminCallback = async (req: Request, res: Response) => {
  try {
    const prismaUser = (req as any).user as any;

    if (!prismaUser) {
      return res.redirect(
        `${process.env.ADMIN_CLIENT_URL || process.env.CLIENT_URL}/login?error=google_failed`,
      );
    }

    // Check if user has admin role
    if (!prismaUser.roleId) {
      return res.redirect(
        `${process.env.ADMIN_CLIENT_URL || process.env.CLIENT_URL}/login?error=not_admin`,
      );
    }

    // Fetch role info
    const userWithRole = await userModel.getUserById(prismaUser.id);

    const token = createJWT(
      prismaUser.id,
      prismaUser.name,
      prismaUser.email,
      prismaUser.avatar ?? "",
      prismaUser.points,
      true,
      userWithRole?.role?.name_role,
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 60 * 1000,
    });

    const params = new URLSearchParams({
      id: String(prismaUser.id),
      username: prismaUser.name,
      role: userWithRole?.role?.name_role || "admin",
      email: prismaUser.email,
    });

    return res.redirect(
      `${process.env.ADMIN_CLIENT_URL || process.env.CLIENT_URL}/login/admin/callback?${params.toString()}`,
    );
  } catch (error) {
    console.error("Google admin callback error:", error);
    return res.redirect(
      `${process.env.ADMIN_CLIENT_URL || process.env.CLIENT_URL}/login?error=server_error`,
    );
  }
};

const authController = {
  login,
  logout,
  getInfo,
  verifyEmail,
  googleCallback,
  googleRegisterCallback,
  googleAdminCallback,
};

export default authController;
