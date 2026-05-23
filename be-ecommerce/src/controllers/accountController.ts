import { Request, Response } from "express";
import userModel from "../models/userModel";
import bcrypt from "bcryptjs";
import { CreateUserType, UpdateUserType } from "../types/UserType";
import { AuthenticatedRequest } from "../types/express.d";

const updateUserById = async (req: Request, res: Response) => {
  try {
    const id = (req as AuthenticatedRequest).user?.userId;

    if (!id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await userModel.getUserById(id);

    if (!user) {
      return res.status(404).json({ message: "User không tồn tại" });
    }

    const { name, email, password, roleId } = req.body || {};
    const file = req.file;

    if (email) {
      const emailExist = await userModel.checkEmailExcludeId(email, id);
      if (emailExist) {
        return res.status(400).json({ message: "Trùng email" });
      }
    }

    if (name) {
      const nameExist = await userModel.checkNameExcludeId(name, id);
      if (nameExist) {
        return res.status(400).json({ message: "Trùng name" });
      }
    }

    const dataUpdate: Partial<UpdateUserType> = {};

    if (file) dataUpdate.avatar = file.path;
    if (name !== undefined) dataUpdate.name = name;
    if (email !== undefined) dataUpdate.email = email;
    if (roleId !== undefined) dataUpdate.roleId = Number(roleId);
    if (password !== undefined) {
      dataUpdate.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
    }

    const updatedUser = await userModel.updateUserById(id, dataUpdate);

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getUserById = async (req: Request, res: Response) => {
  try {
    const id = (req as AuthenticatedRequest).user?.userId;

    if (!id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await userModel.getUserById(id);

    if (!user) {
      return res.status(400).json("Không tồn tại tài khoản này");
    }

    res.status(200).json({ message: "Lấy dữ liệu thành công", data: user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const accountController = {
  getUserById,
  updateUserById,
};

export default accountController;
