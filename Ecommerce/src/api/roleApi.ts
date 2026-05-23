import { togglePermissionGroupToRole } from "../types/RolePermissionGroup";
import { CreateRole, UpdateRole } from "../types/RoleType";
import axios from "../utils/axiosConfig";

export const assignPermissionGroupToRole = async (
  data: togglePermissionGroupToRole,
) => {
  const res = await axios.post("/role-permission-groups", data);
  return res.data;
};

export const addRole = async (data: CreateRole) => {
  const res = await axios.post("/roles", data);
  return res.data;
};

export const getAllRole = async (limit?: number, page?: number, search?: string) => {
  const res = await axios.get("/roles", {
    params: {
      ...(limit ? { limit } : {}),
      ...(page ? { page } : {}),
      ...(search ? { search } : {}),
    },
  });
  return res.data;
};

export const getRoleById = async (id: number) => {
  const res = await axios.get("/roles/" + id);
  return res.data;
};

export const deleteRoleById = async (id: number) => {
  const res = await axios.delete("/roles/" + id);
  return res.data;
};

export const updateRoleById = async (id: number, data: UpdateRole) => {
  const res = await axios.put("/roles/" + id, data);
  return res.data;
};
