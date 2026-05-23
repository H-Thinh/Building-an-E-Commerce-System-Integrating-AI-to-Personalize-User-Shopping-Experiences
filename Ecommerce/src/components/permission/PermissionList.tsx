import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Pagination } from "antd";

import { Permission } from "../../types/PermissionType";

import { getAllPermission } from "../../api/permissionApi";

import { useToast } from "../../hook/useToast";

import ButtonIconEdit from "../common/ButtonIconEdit";
import ButtonIconDelete from "../common/ButtonIconDelete";

interface PermissionListProps {
  catePermission: number;
  searchPermission: string;
}

function PermissionList({
  catePermission,
  searchPermission,
}: PermissionListProps) {
  const { showToast } = useToast();

  const navigate = useNavigate();

  const [page, setPage] = useState<number>(1);

  const [totalPermissions, setTotalPermissions] = useState(0);

  const limitPermissions = 10;

  const [dataPermission, setDataPermission] = useState<Permission[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const filteredDatePermission = useMemo(() => {
    return dataPermission.filter((per) =>
      catePermission ? per.groupId === catePermission : per,
    );
  }, [catePermission, dataPermission]);

  const { isAllChecked, isSomeChecked } = useMemo(() => {
    const total = dataPermission.length;
    const checkedCount = dataPermission.filter((p) => p.checked).length;

    return {
      isAllChecked: total > 0 && checkedCount === total,
      isSomeChecked: checkedCount > 0 && checkedCount < total,
    };
  }, [dataPermission]);

  const getDataAllPermission = async (search?: string) => {
    try {
      setIsLoading(true);
      const resPermission = await getAllPermission(limitPermissions, page, search);
      setDataPermission(
        resPermission.data.map((permision: Permission) => ({
          ...permision,
          checked: false,
        })),
      );
      setTotalPermissions(resPermission.total || 0);
    } catch (error: any) {
      showToast(
        error.response?.data?.message || "Tạo nhóm quyền thất bại",
        "error",
      );
      setDataPermission([]);
      setTotalPermissions(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllPermission();
  }, [page]);

  useEffect(() => {
    setPage(1);
    getDataAllPermission(searchPermission.trim() || undefined);
  }, [searchPermission]);

  return (
    <div className="overflow-hidden rounded-xl border border-[#cfe8d5] dark:border-[#2a4030] bg-surface-light dark:bg-surface-dark shadow-sm mt-8">
      {isLoading ? (
        <div className="p-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">
            Đang tải...
          </p>
        </div>
      ) : filteredDatePermission.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-text-muted-light dark:text-text-muted-dark">
            {searchPermission
              ? "Không tìm thấy quyền nào"
              : "Chưa có quyền nào"}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-text-secondary dark:text-gray-400">
          <thead className="bg-[#f8fcf9] dark:bg-gray-800 text-xs uppercase text-text-main dark:text-gray-300">
            <tr>
              <th className="px-6 py-4 font-bold" scope="col">
                <div className="flex items-center gap-2">
                  <input
                    className="h-4 w-4 rounded border-gray-300 bg-gray-100 text-primary focus:ring-2 focus:ring-primary checkbox-accent"
                    type="checkbox"
                    checked={isAllChecked}
                    ref={(el) => {
                      if (el) el.indeterminate = !isAllChecked && isSomeChecked;
                    }}
                    onChange={(e) => {
                      const checked = e.target.checked;

                      setDataPermission((prev) =>
                        prev.map((p) => ({ ...p, checked })),
                      );
                    }}
                  />
                  Tên quyền
                </div>
              </th>
              <th className="px-6 py-4 font-bold" scope="col">
                Mã quyền
              </th>
              <th className="px-6 py-4 font-bold" scope="col">
                Mô tả
              </th>
              <th className="px-6 py-4 font-bold" scope="col">
                Ngày cập nhật
              </th>
              <th className="px-6 py-4 font-bold text-center" scope="col">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#cfe8d5] dark:divide-[#2a4030]">
            {filteredDatePermission.map((permission) => {
              return (
                <tr className="group hover:bg-[#e7f3ea] dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-text-main dark:text-white whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <input
                        className="h-4 w-4 rounded border-gray-300 bg-gray-100 text-primary focus:ring-2 focus:ring-primary checkbox-accent"
                        type="checkbox"
                        checked={permission.checked}
                        onChange={(e) => {
                          const checked = e.target.checked;

                          setDataPermission((prev) =>
                            prev.map((p) =>
                              p.id == permission.id ? { ...p, checked } : p,
                            ),
                          );
                        }}
                      />
                      <span>{permission.label}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-900/30 dark:text-blue-400">
                      {permission.name}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4 max-w-xs truncate"
                    title="Cho phép thêm, sửa, xóa sản phẩm"
                  >
                    {permission.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(permission.updatedAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <ButtonIconEdit
                        onClick={() =>
                          navigate({
                            pathname: "add",
                            search: `?id=${permission.id}`,
                          })
                        }
                      />
                      <ButtonIconDelete />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#cfe8d5] dark:border-[#2a4030] bg-[#f8fcf9] dark:bg-gray-800 px-4 py-3 sm:px-6">
        <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
          Hiển thị{" "}
          <span className="font-medium">{(page - 1) * limitPermissions + 1}</span>{" "}
          - <span className="font-medium">{Math.min(page * limitPermissions, totalPermissions)}</span> trên{" "}
          <span className="font-medium">{totalPermissions}</span> quyền
        </p>
        <Pagination
          current={page}
          total={totalPermissions}
          pageSize={limitPermissions}
          onChange={(e) => setPage(e)}
        />
      </div>
    </>
  )}
    </div>
  );
}

export default PermissionList;
