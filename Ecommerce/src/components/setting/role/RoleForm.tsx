import { Modal, Switch } from "antd";

import React, { useEffect, useState } from "react";

import Header from "../../common/Header";
import Button from "../../common/Button";

import { FaRegSave } from "react-icons/fa";

import { getAllPermissionGroup } from "../../../api/permissionApi";
import { addRole, getRoleById, updateRoleById } from "../../../api/roleApi";

import { useToast } from "../../../hook/useToast";

import { PermissionGroupWithPermissions } from "../../../types/PermissionGroupType";

import { CreateRole, UpdateRole } from "../../../types/RoleType";

import {
  iconForPermissionGroup,
  getPermissionGroupIcon,
  PermissionGroupKey,
} from "../../../utils/icon/IconPermissionGroup";

interface RoleFormProps {
  idRole: number | null;
  isShowModalRole: boolean;
  setIdRole: React.Dispatch<React.SetStateAction<number | null>>;
  setIsShowModalRole: React.Dispatch<React.SetStateAction<boolean>>;
  getDataAllRoles: () => void;
}

function RoleForm({
  idRole,
  setIdRole,
  isShowModalRole,
  setIsShowModalRole,
  getDataAllRoles,
}: RoleFormProps) {
  const { showToast } = useToast();

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof input, string>>
  >({});

  const [originalInput, setOriginalInput] = useState<CreateRole | null>(null);

  const [input, setInput] = useState<CreateRole>({
    description: "",
    name: "",
    permissions: [],
  });

  const [dataPermissionGroup, setDataPermissionGroup] = useState<
    PermissionGroupWithPermissions[]
  >([]);

  function handleCloseModal() {
    setIsShowModalRole(false);
    setIdRole(null);
    getDataAllRoles();
  }

  const getDataAllPermissionGroups = async () => {
    try {
      const resPermissionGroup = await getAllPermissionGroup();
      setDataPermissionGroup(
        resPermissionGroup.data.map((item: PermissionGroupWithPermissions) => ({
          ...item,
          checked: false,
        })),
      );
    } catch (error: any) {
      showToast(
        error.response?.data?.message || "Tạo nhóm quyền thất bại",
        "error",
      );
    }
  };

  function buildUpdateRole(data: CreateRole): UpdateRole | null {
    const payload: UpdateRole = {};
    let hasChange = false;

    if (data.name !== undefined && data.name !== originalInput?.name) {
      payload.name = data.name;
      hasChange = true;
    }

    if (
      data.description !== undefined &&
      data.description !== originalInput?.description
    ) {
      payload.description = data.description;
      hasChange = true;
    }

    const isSamePermissions =
      originalInput &&
      data.permissions.length === originalInput.permissions.length &&
      data.permissions.every((id) => originalInput.permissions.includes(id));

    if (!isSamePermissions) {
      payload.permissions = data.permissions;
      hasChange = true;
    }

    return hasChange ? payload : null;
  }

  const getDataRoleById = async (id: number) => {
    try {
      const resRole = await getRoleById(id);

      const data: CreateRole = {
        name: resRole.data.name,
        description: resRole.data.description,
        permissions: resRole.data.permissions,
      };

      setInput(data);
      setOriginalInput(data);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  useEffect(() => {
    getDataAllPermissionGroups();
  }, []);

  useEffect(() => {
    if (idRole === null) return;

    getDataRoleById(idRole);
  }, [idRole]);

  const handleChangeInput = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTogglePermission = (permissionId: number) => {
    setErrors((prev) => ({ ...prev, permissions: "" }));

    setInput((prev) => {
      const exists = prev.permissions.includes(permissionId);

      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((id) => id !== permissionId)
          : [...prev.permissions, permissionId],
      };
    });
  };

  const handleSubmitRole = async () => {
    try {
      const newErrors: Partial<typeof errors> = {};

      if (!input.name) {
        newErrors.name = "Vui lòng nhập tên vai trò";
      }

      if (!input.description) {
        newErrors.description = "Vui lòng nhập mô tả cho vai trò";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showToast("Vui lòng điền đầy đủ thông tin", "error");
        return;
      }

      setErrors({});

      const data: CreateRole = {
        name: input.name,
        description: input.description,
        permissions: input.permissions,
      };

      if (idRole) {
        const payload = buildUpdateRole(data);

        if (!payload) {
          showToast("Không có thay đổi nào để cập nhật", "warning");
          return;
        }
        console.log('Đang cập nhật vai trò:', idRole);
        const resRole = await updateRoleById(idRole, payload);
        console.log('Cập nhật vai trò thành công:', resRole);
        showToast("Cập nhật vai trò thành công!", "success");
        setOriginalInput(input);
      } else {
        console.log('Đang tạo vai trò mới...');
        const resRole = await addRole(data);
        console.log('Tạo vai trò thành công:', resRole);
        showToast("Tạo vai trò thành công!", "success");
      }

      handleCloseModal();
    } catch (error: any) {
      console.error('Lỗi vai trò:', error);
      showToast(
        error.response?.data?.message || "Thao tác thất bại",
        "error",
      );
    }
  };

  return (
    <Modal
      open={isShowModalRole}
      onCancel={handleCloseModal}
      footer={null}
      width="auto"
      closable={false}
    >
      <main className="flex-1 p-8 overflow-y-auto">
        <Header
          title="Phân quyền chi tiết"
          content="Phân quyền cho vai trò"
          component={
            <>
              <Button
                title="Hủy"
                onClick={handleCloseModal}
                className="border border-border-light dark:border-border-dark font-semibold text-sm hover:bg-primary/20"
              />
              <Button
                title={`${idRole ? "Cập nhật" : "Lưu"} vai trò`}
                icon={<FaRegSave className="text-xl" />}
                onClick={handleSubmitRole}
              />
            </>
          }
        />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-1.5">
                    Tên hiển thị
                  </label>
                  <input
                    className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg px-3 py-2 text-sm text-text-light dark:text-text-dark focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all"
                    type="text"
                    name="name"
                    value={input.name}
                    onChange={handleChangeInput}
                  />
                  <p className="text-red-500 font-medium">{errors.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-light dark:text-text-dark mb-1.5">
                    Mô tả
                  </label>
                  <textarea
                    className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg px-3 py-2 text-sm text-text-light dark:text-text-dark focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none"
                    rows={4}
                    name="description"
                    value={input.description}
                    onChange={handleChangeInput}
                  />
                  <p className="text-red-500 font-medium">
                    {errors.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="xl:col-span-8">
            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm">
              <p className="ml-2 mt-2 text-red-500 font-medium">
                {errors.permissions}
              </p>
              {dataPermissionGroup.map((perGroup) => {
                const Icon = getPermissionGroupIcon(perGroup.name);
                const permissions = perGroup.permissions.map((per) => {
                  return (
                    <label
                      key={per.id}
                      className={`relative flex items-start py-3 px-4 rounded-lg border border-border-light dark:border-border-dark ${
                        perGroup.checked
                          ? "hover:bg-background-light dark:hover:bg-background-dark cursor-pointer transition-colors group opacity-75"
                          : "bg-background-light dark:bg-background-dark "
                      } `}
                    >
                      <div className="flex items-center h-5 mt-0.5">
                        <input
                          className="w-4 h-4 text-primary bg-background-light border-border-light rounded focus:ring-primary dark:focus:ring-primary dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                          type="checkbox"
                          checked={
                            per.checked || input.permissions.includes(per.id)
                          }
                          onClick={() => handleTogglePermission(per.id)}
                          onChange={(e) => {
                            const checked = e.target.checked;

                            setDataPermissionGroup((prev) =>
                              prev.map((p) => ({
                                ...p,
                                permissions: p.permissions.map((item) =>
                                  item.id === per.id
                                    ? { ...item, checked }
                                    : item,
                                ),
                              })),
                            );
                          }}
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <span className="font-medium text-text-light dark:text-text-dark group-hover:text-primary transition-colors">
                          {per.label}
                        </span>
                        <p className="text-xs text-text-muted-light dark:text-text-muted-dark mt-0.5">
                          {per.description}
                        </p>
                      </div>
                    </label>
                  );
                });
                return (
                  <div
                    className="p-6 border-b border-border-light dark:border-border-dark"
                    key={perGroup.id}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex gap-3">
                        <div className="mt-1 p-2 bg-background-light dark:bg-background-dark rounded-lg">
                          <Icon className="text-text-muted-light" size={25} />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-text-light dark:text-text-dark">
                            {perGroup.label}
                          </h3>
                          <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
                            {perGroup.description}
                          </p>
                        </div>
                      </div>
                      <label className="inline-flex items-center cursor-pointer">
                        <Switch
                          checked={perGroup.checked}
                          onChange={(checked) => {
                            setDataPermissionGroup((prev) =>
                              prev.map((p) =>
                                p.id === perGroup.id ? { ...p, checked } : p,
                              ),
                            );
                            if (!checked) {
                              const permissionIds = perGroup.permissions.map(
                                (p) => p.id,
                              );

                              setInput((prev) => ({
                                ...prev,
                                permissions: prev.permissions.filter(
                                  (id) => !permissionIds.includes(id),
                                ),
                              }));
                            } else {
                              const selectedPermissionIds = perGroup.permissions
                                .filter((p) => p.checked)
                                .map((p) => p.id);

                              setInput((prev) => ({
                                ...prev,
                                permissions: [
                                  ...prev.permissions,
                                  ...selectedPermissionIds,
                                ],
                              }));
                            }
                          }}
                        />
                        <span className="ms-3 text-sm font-medium text-text-muted-light dark:text-text-muted-dark">
                          Bật nhóm
                        </span>
                      </label>
                    </div>
                    <div
                      className={`grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 ${
                        perGroup.checked ? "" : "opacity-50 pointer-events-none"
                      }`}
                    >
                      {permissions}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </Modal>
  );
}

export default RoleForm;
