import { FaRegSave } from "react-icons/fa";
import { RxDoubleArrowDown } from "react-icons/rx";

import Button from "../common/Button";
import HeaderPage from "../common/Header";

import { Modal } from "antd";

import React, { useEffect, useState } from "react";

import { useToast } from "../../hook/useToast";

import { CreateEmployee } from "../../types/EmployeeType";

import { getAllRole } from "../../api/roleApi";
import {
  createEmployee,
  getEmployeeById,
  updateEmployee,
} from "../../api/employeeApi";

interface EmployeeFormprops {
  isOpenModal: boolean;
  setIsOpenModal: React.Dispatch<React.SetStateAction<boolean>>;
  idEmployee: number | null;
  setIdEmployee: React.Dispatch<React.SetStateAction<number | null>>;
  onReload: () => void;
}

function EmployeeForm({
  isOpenModal,
  setIsOpenModal,
  idEmployee,
  setIdEmployee,
  onReload,
}: EmployeeFormprops) {
  const { showToast } = useToast();

  const isEditMode = idEmployee !== null;

  const [input, setInput] = useState<{
    name: string;
    email: string;
    phone: string;
    roleId: number;
  }>({ email: "", name: "", phone: "", roleId: 0 });

  const [originalInput, setOriginalInput] = useState<typeof input | null>(null);

  const [dateRole, setDataRole] = useState<{ id: number; name: string }[]>([]);

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof input, string>>
  >({});

  const [isLoading, setIsLoading] = useState(false);

  function handleChangeInput(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const getDataPermission = async () => {
    try {
      const resRole = await getAllRole();
      setDataRole(resRole.data);
    } catch (error: any) {
      showToast(
        error.response?.data?.message || "Tải danh sách vai trò thất bại",
        "error",
      );
    }
  };

  const getDataEmployeeById = async (id: number) => {
    try {
      setIsLoading(true);
      const res = await getEmployeeById(id);
      const emp = res.data;
      const data = {
        name: emp.name || "",
        email: emp.email || "",
        phone: emp.phone || "",
        roleId: emp.roleId || 0,
      };
      setInput(data);
      setOriginalInput(data);
    } catch (error: any) {
      showToast(
        error.response?.data?.message || "Tải thông tin nhân viên thất bại",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataPermission();
  }, []);

  useEffect(() => {
    if (!isOpenModal) return;
    if (isEditMode && idEmployee) {
      getDataEmployeeById(idEmployee);
    } else {
      // Reset form khi mở modal tạo mới
      setInput({ email: "", name: "", phone: "", roleId: 0 });
      setOriginalInput(null);
      setErrors({});
    }
  }, [isOpenModal, idEmployee]);

  const handleClose = () => {
    setIsOpenModal(false);
    setIdEmployee(null);
    setInput({ email: "", name: "", phone: "", roleId: 0 });
    setOriginalInput(null);
    setErrors({});
  };

  const handleSubmit = async () => {
    try {
      const newErrors: Partial<typeof errors> = {};

      if (!input.name.trim()) newErrors.name = "Vui lòng nhập tên của nhân viên";
      if (!input.email.trim()) newErrors.email = "Vui lòng nhập email của nhân viên";
      if (!input.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại của nhân viên";
      if (!input.roleId) newErrors.roleId = "Vui lòng chọn vai trò cho nhân viên";

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showToast("Vui lòng điền đầy đủ thông tin", "error");
        return;
      }

      if (isEditMode && idEmployee) {
        // Chỉ gửi các field đã thay đổi
        const updateData: Record<string, any> = {};
        if (input.name !== originalInput?.name) updateData.name = input.name;
        if (input.email !== originalInput?.email) updateData.email = input.email;
        if (input.phone !== originalInput?.phone) updateData.phone = input.phone;
        if (input.roleId !== originalInput?.roleId) updateData.roleId = Number(input.roleId);

        if (Object.keys(updateData).length === 0) {
          showToast("Không có thông tin nào thay đổi", "warning");
          return;
        }

        await updateEmployee(idEmployee, updateData);
        showToast("Cập nhật nhân viên thành công!", "success");
      } else {
        const data: CreateEmployee = {
          name: input.name,
          email: input.email,
          phone: input.phone,
          roleId: Number(input.roleId),
        };
        await createEmployee(data);
        showToast("Tạo nhân viên thành công!", "success");
      }

      handleClose();
      onReload();
    } catch (error: any) {
      showToast(
        error.response?.data?.message ||
          (isEditMode ? "Cập nhật thất bại" : "Tạo nhân viên thất bại"),
        "error",
      );
    }
  };

  return (
    <Modal
      width="auto"
      open={isOpenModal}
      onCancel={handleClose}
      footer={null}
      closable={false}
    >
      <HeaderPage
        title={isEditMode ? "Cập nhật nhân viên" : "Thêm nhân viên mới"}
        content={
          isEditMode
            ? "Chỉnh sửa thông tin và vai trò của nhân viên"
            : "Điền thông tin dưới đây để tạo hồ sơ nhân viên và gán vai trò"
        }
        component={
          <>
            <Button
              title="Hủy"
              onClick={handleClose}
              className="border border-border-light dark:border-border-dark font-semibold text-sm hover:bg-primary/20"
            />
            <Button
              title={isEditMode ? "Cập nhật" : "Thêm nhân viên"}
              icon={<FaRegSave className="text-xl" />}
              onClick={handleSubmit}
            />
          </>
        }
      />
      <div className="mt-4">
        <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <div className="p-6 border-b border-border-light dark:border-border-dark">
            <h2 className="text-lg font-semibold">
              Thông tin cá nhân &amp; Vai trò
            </h2>
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
              </div>
            ) : (
              <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    className="text-sm font-medium mb-1 block"
                    htmlFor="full-name"
                  >
                    Tên đầy đủ *
                  </label>
                  <input
                    className="w-full px-4 py-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark"
                    id="full-name"
                    placeholder="Ví dụ: Trần Văn B"
                    type="text"
                    name="name"
                    value={input.name}
                    onChange={handleChangeInput}
                  />
                  <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                </div>

                <div>
                  <label
                    className="text-sm font-medium mb-1 block"
                    htmlFor="email"
                  >
                    Email *
                  </label>
                  <input
                    className="w-full px-4 py-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark"
                    id="email"
                    placeholder="Ví dụ: nhanvien@company.com"
                    type="email"
                    name="email"
                    value={input.email}
                    onChange={handleChangeInput}
                  />
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                </div>

                <div>
                  <label
                    className="text-sm font-medium mb-1 block"
                    htmlFor="phone-number"
                  >
                    Số điện thoại *
                  </label>
                  <input
                    className="w-full px-4 py-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark"
                    id="phone-number"
                    placeholder="Ví dụ: 0987654321"
                    type="tel"
                    name="phone"
                    value={input.phone}
                    onChange={handleChangeInput}
                  />
                  <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                </div>

                <div className="md:col-span-2">
                  <label
                    className="text-sm font-medium mb-2 block"
                    htmlFor="role"
                  >
                    Gán vai trò *
                  </label>
                  <div className="relative">
                    <select
                      name="roleId"
                      value={input.roleId}
                      onChange={handleChangeInput}
                      className="w-full px-4 py-2.5 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                      id="role"
                    >
                      <option value={0}>Chọn vai trò...</option>
                      {dateRole.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-text-muted-light dark:text-text-muted-dark">
                      <RxDoubleArrowDown className="text-xl" />
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-text-muted-light dark:text-text-muted-dark">
                    Vai trò sẽ xác định quyền hạn truy cập của nhân viên trong
                    hệ thống.
                  </p>
                  <p className="text-red-500 text-xs mt-1">{errors.roleId}</p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default EmployeeForm;
