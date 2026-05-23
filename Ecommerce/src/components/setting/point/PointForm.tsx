import { Modal } from "antd";

import HeaderPage from "../../common/Header";
import Button from "../../common/Button";

import { FaRegSave } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";

import { ChangeEvent, useEffect, useState } from "react";

import { CreatePointRule, UpdatePointRule } from "../../../types/PointRuleType";

import { useToast } from "../../../hook/useToast";

import {
  createPointRule,
  deletePointRuleById,
  getPointRuleById,
  updatePointRuleById,
} from "../../../api/pointRuleApi";

import { useConfirmDialog } from "../../../hook/useConfirmDialog";

interface PointFormProps {
  idPointRule: number | null;
  isShowModalPoint: boolean;
  setIdPointRule: React.Dispatch<React.SetStateAction<number | null>>;
  setIsShowModalPoint: React.Dispatch<React.SetStateAction<boolean>>;
  getDataALlPointRules: () => void;
}

const DEFAULT_INPUT: CreatePointRule = {
  discount_type: "fixed",
  discount_value: 0,
  point: 0,
};

function PointForm({
  idPointRule,
  isShowModalPoint,
  setIdPointRule,
  setIsShowModalPoint,
  getDataALlPointRules,
}: PointFormProps) {
  const { showToast } = useToast();

  const { showConfirm, ConfirmDialogComponent } = useConfirmDialog();

  const [inputPoint, setInputPoint] = useState<CreatePointRule>(DEFAULT_INPUT);

  const [originalPoint, setOriginalPoint] = useState<UpdatePointRule | null>(
    null,
  );

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof inputPoint, string>>
  >({});

  function handleInputChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setInputPoint((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleCloseModal() {
    setIsShowModalPoint(false);
    setIdPointRule(null);
    setInputPoint(DEFAULT_INPUT);
  }

  function buildUpdatePointRule(data: CreatePointRule): UpdatePointRule | null {
    const payload: UpdatePointRule = {};
    let hasChange = false;

    if (
      data.discount_type !== undefined &&
      data.discount_type !== originalPoint?.discount_type
    ) {
      payload.discount_type = data.discount_type;
      hasChange = true;
    }

    if (
      data.discount_value !== undefined &&
      String(data.discount_value) !== String(originalPoint?.discount_value)
    ) {
      payload.discount_value = data.discount_value;
      hasChange = true;
    }

    if (
      data.point !== undefined &&
      String(data.point) !== String(originalPoint?.point)
    ) {
      payload.point = data.point;
      hasChange = true;
    }

    return hasChange ? payload : null;
  }

  const handleGetDataPointRuleById = async (id: number) => {
    try {
      const resPointRule = await getPointRuleById(id);

      const data = {
        discount_type: resPointRule.data.discount_type,
        discount_value: resPointRule.data.discount_value,
        point: resPointRule.data.required_points,
      };

      setInputPoint(data);
      setOriginalPoint(data);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  const handleSubmitPointRule = async () => {
    try {
      const newErrors: Partial<typeof errors> = {};

      if (!inputPoint.point || Number(inputPoint.point) <= 0) {
        newErrors.point = "Vui lòng nhập tên số cần để đổi điểm";
      }

      if (
        !inputPoint.discount_value ||
        Number(inputPoint.discount_value) <= 0
      ) {
        newErrors.discount_value =
          "Vui lòng nhập tên số tiền hoặc giá trị sẽ giảm";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showToast("Vui lòng điền đầy đủ thông tin", "error");
        return;
      }

      setErrors({});

      const data: CreatePointRule = {
        discount_type: inputPoint.discount_type,
        discount_value: inputPoint.discount_value,
        point: inputPoint.point,
      };

      if (idPointRule) {
        const payload = buildUpdatePointRule(data);

        if (!payload) {
          showToast("Không có thay đổi nào để cập nhật", "warning");
          return;
        }

        console.log('Đang cập nhật quy tắc điểm:', idPointRule);
        await updatePointRuleById(idPointRule, payload);
        console.log('Cập nhật quy tắc điểm thành công');

        showToast("Cập nhật quy tắc điểm thành công!", "success");
      } else {
        console.log('Đang tạo quy tắc điểm mới...');
        await createPointRule(data);
        console.log('Tạo quy tắc điểm thành công');
        showToast("Tạo quy tắc điểm thành công!", "success");
      }

      handleCloseModal();
      getDataALlPointRules();
    } catch (error: any) {
      console.error('Lỗi quy tắc điểm:', error);
      showToast(error.response?.data?.message || "Thao tác thất bại", "error");
    }
  };

  const handleDeletePointRule = (id: number) => {
    showConfirm({
      type: "delete",
      itemName: "Bạn có xác nhận xóa vai trò này?",
      onConfirm: async () => {
        try {
          await deletePointRuleById(id);
          showToast("Xóa thành công luật point", "success");
          getDataALlPointRules();
        } catch (error: any) {
          showToast(error.response?.data?.message || "Lỗi", "error");
        }
      },
      afterClose: handleCloseModal,
    });
  };

  useEffect(() => {
    if (!idPointRule) {
      setInputPoint(DEFAULT_INPUT);
      setOriginalPoint(null);
      return;
    }

    handleGetDataPointRuleById(idPointRule);
  }, [idPointRule]);

  return (
    <Modal
      open={isShowModalPoint}
      onCancel={handleCloseModal}
      footer={
        idPointRule ? (
          <Button
            className="bg-danger hover:opacity-90"
            title="Xóa"
            icon={<RiDeleteBinLine className="text-xl" />}
            onClick={() => handleDeletePointRule(idPointRule)}
          />
        ) : null
      }
      width="1200px"
      closable={false}
    >
      <HeaderPage
        title={`${idPointRule ? "Cập nhật" : "Tạo"} điểm thưởng`}
        content={`Điền thông tin chi tiết để ${idPointRule ? "cập nhật" : "tạo"} điểm thưởng.`}
        component={
          <>
            <Button
              title="Hủy"
              onClick={handleCloseModal}
              className="border border-border-light dark:border-border-dark font-semibold text-sm hover:bg-primary/20"
            />
            <Button
              title={`${idPointRule ? "Cập nhật" : "Lưu"} điểm thưởng`}
              icon={<FaRegSave className="text-xl" />}
              onClick={handleSubmitPointRule}
            />
          </>
        }
      />
      <div className="mt-8 grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Thông tin cơ bản</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="campaign-point"
                >
                  Số điểm thưởng
                </label>
                <input
                  className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm"
                  id="campaign-point"
                  name="point"
                  onChange={handleInputChange}
                  value={inputPoint.point}
                  type="number"
                />
                {errors.point && (
                  <p className="text-red-500 text-xs mt-1">{errors.point}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Chi tiết giảm giá</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="discount-type"
                >
                  Loại giảm giá
                </label>
                <select
                  onChange={handleInputChange}
                  className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm"
                  id="discount-type"
                  name="discount_type"
                  value={inputPoint.discount_type}
                >
                  <option value={"percent"}>Phần trăm</option>
                  <option value={"fixed"}>Số tiền cố định</option>
                </select>
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="discount-value"
                >
                  Giá trị
                </label>
                <div className="relative">
                  <input
                    className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm pr-10"
                    id="discount-value"
                    name="discount_value"
                    type="number"
                    onChange={handleInputChange}
                    value={inputPoint.discount_value}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted-light dark:text-text-muted-dark text-sm">
                    {inputPoint.discount_type === "percent" ? "%" : "đ"}
                  </span>
                </div>
                {errors.discount_value && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.discount_value}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {ConfirmDialogComponent}
    </Modal>
  );
}

export default PointForm;
