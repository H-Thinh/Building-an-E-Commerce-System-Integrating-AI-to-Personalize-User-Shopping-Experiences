import { Modal } from "antd";

import HeaderPage from "../../common/Header";
import Button from "../../common/Button";

import { FaRegSave } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";

import { ChangeEvent, useEffect, useState } from "react";

import {
  CreatePaymentMethood,
  UpdatePaymentMethood,
} from "../../../types/PaymentMethoodType";
import { useToast } from "../../../hook/useToast";
import {
  createPaymentMethood,
  deletePaymentMethodById,
  getPaymentMethodById,
  updatePaymentMethodById,
} from "../../../api/paymentMethoodApi";
import { useConfirmDialog } from "../../../hook/useConfirmDialog";

interface PaymentFormProps {
  idPaymentMethood: number | null;
  isShowModalPayment: boolean;
  setIsShowModalPayment: React.Dispatch<React.SetStateAction<boolean>>;
  setIdPaymentMethood: React.Dispatch<React.SetStateAction<number | null>>;
  getDataALlPaymentMethoods: () => void;
}

const DEFAULT_INPUT: CreatePaymentMethood = {
  code: "",
  description: "",
  name: "",
};

function PaymentForm({
  idPaymentMethood,
  isShowModalPayment,
  setIdPaymentMethood,
  setIsShowModalPayment,
  getDataALlPaymentMethoods,
}: PaymentFormProps) {
  const { showToast } = useToast();
  const { showConfirm, ConfirmDialogComponent } = useConfirmDialog();

  const [inputPaymentMethod, setInputPaymentMethod] =
    useState<CreatePaymentMethood>(DEFAULT_INPUT);

  const [originalInput, setOriginalInput] =
    useState<CreatePaymentMethood | null>(null);

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof inputPaymentMethod, string>>
  >({});

  function handleCloseModal() {
    setIsShowModalPayment(false);
    setIdPaymentMethood(null);
    setInputPaymentMethod(DEFAULT_INPUT);
  }

  function handleInputChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    setInputPaymentMethod((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  function buildUpdatePaymentMethood(
    data: CreatePaymentMethood,
  ): UpdatePaymentMethood | null {
    const payload: UpdatePaymentMethood = {};
    let hasChange = false;

    if (data.name !== undefined && data.name !== originalInput?.name) {
      payload.name = data.name;
      hasChange = true;
    }

    if (data.code !== undefined && data.code !== originalInput?.code) {
      payload.code = data.code;
      hasChange = true;
    }

    if (
      data.description !== undefined &&
      data.description !== originalInput?.description
    ) {
      payload.description = data.description;
      hasChange = true;
    }

    return hasChange ? payload : null;
  }

  const handleGetPaymentMethoodById = async (id: number) => {
    try {
      const res = await getPaymentMethodById(id);

      const data: CreatePaymentMethood = {
        name: res.data.name,
        code: res.data.code,
        description: res.data.description,
      };

      setInputPaymentMethod(data);
      setOriginalInput(data);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  const handleSubmitPaymentMethood = async () => {
    try {
      const newErrors: Partial<typeof errors> = {};

      if (!inputPaymentMethod.name) {
        newErrors.name = "Vui lòng nhập tên của phương thức thanh toán";
      }

      if (!inputPaymentMethod.code) {
        newErrors.code = "Vui lòng nhập mã của phương thức thanh toán";
      }

      if (!inputPaymentMethod.description) {
        newErrors.description = "Vui lòng mô tả về phương thức thanh toán";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showToast("Vui lòng điền đầy đủ thông tin", "error");
        return;
      }

      setErrors({});

      const data: CreatePaymentMethood = {
        code: inputPaymentMethod.code,
        description: inputPaymentMethod.description,
        name: inputPaymentMethod.name,
      };

      if (idPaymentMethood) {
        const payload = buildUpdatePaymentMethood(data);

        if (!payload) {
          showToast("Không có thay đổi nào để cập nhật", "warning");
          return;
        }

        console.log('Đang cập nhật phương thức thanh toán:', idPaymentMethood);
        await updatePaymentMethodById(idPaymentMethood, payload);
        console.log('Cập nhật phương thức thanh toán thành công');
        showToast("Cập nhật phương thức thanh toán thành công!", "success");
        setOriginalInput(inputPaymentMethod);
      } else {
        console.log('Đang tạo phương thức thanh toán mới...');
        await createPaymentMethood(data);
        console.log('Tạo phương thức thanh toán thành công');
        showToast("Tạo phương thức thanh toán thành công!", "success");
      }

      handleCloseModal();
      getDataALlPaymentMethoods();
    } catch (error: any) {
      console.error('Lỗi phương thức thanh toán:', error);
      showToast(error.response?.data?.message || "Thao tác thất bại", "error");
    }
  };

  const handleDeletePaymentMethood = (id: number) => {
    showConfirm({
      type: "delete",
      itemName: "Bạn có xác nhận xóa phương thức thanh toán này?",
      onConfirm: async () => {
        try {
          const resPatMe = await deletePaymentMethodById(id);
          showToast(resPatMe.message, resPatMe.type);
          getDataALlPaymentMethoods();
        } catch (error: any) {
          showToast(error.response?.data?.message || "Lỗi", "error");
        }
      },
      afterClose: handleCloseModal,
    });
  };

  useEffect(() => {
    if (!idPaymentMethood) {
      setInputPaymentMethod(DEFAULT_INPUT);
      setOriginalInput(null);
      return;
    }

    handleGetPaymentMethoodById(idPaymentMethood);
  }, [idPaymentMethood]);

  return (
    <Modal
      open={isShowModalPayment}
      onCancel={handleCloseModal}
      footer={
        idPaymentMethood ? (
          <Button
            className="bg-danger hover:opacity-90"
            title="Xóa"
            icon={<RiDeleteBinLine className="text-xl" />}
            onClick={() => handleDeletePaymentMethood(idPaymentMethood)}
          />
        ) : null
      }
      width="980px"
      closable={false}
    >
      <HeaderPage
        title={`${idPaymentMethood ? "Cập nhật" : "Tạo"} phương thức thanh toán`}
        content={`Điền thông tin chi tiết để ${idPaymentMethood ? "cập nhật" : "tạo"} phương thức thanh toán.`}
        component={
          <>
            <Button
              title="Hủy"
              onClick={handleCloseModal}
              className="border border-border-light dark:border-border-dark font-semibold text-sm hover:bg-primary/20"
            />
            <Button
              title={`${idPaymentMethood ? "Cập nhật" : "Lưu"} thanh toán`}
              icon={<FaRegSave className="text-xl" />}
              onClick={handleSubmitPaymentMethood}
            />
          </>
        }
      />
      <div className="mt-8 gap-8">
        <div className="flex flex-col gap-6">
          <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-6">
            <h3 className="text-lg font-bold mb-4">Thông tin cơ bản</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="payment-name"
                >
                  Tên phương thức thanh toán
                </label>
                <input
                  className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm"
                  id="payment-name"
                  name="name"
                  onChange={handleInputChange}
                  value={inputPaymentMethod.name}
                  placeholder="Ví dụ: Thanh toán qua VNPAY"
                  type="text"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="payment-code"
                >
                  Mã code của phương thức thanh toán
                </label>
                <input
                  className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm"
                  id="payment-code"
                  name="code"
                  onChange={handleInputChange}
                  value={inputPaymentMethod.code}
                  placeholder="Ví dụ: COD"
                  type="text"
                />
                {errors.code && (
                  <p className="text-red-500 text-xs mt-1">{errors.code}</p>
                )}
              </div>
              <div>
                <label
                  className="block text-sm font-medium text-text-muted-light dark:text-text-muted-dark mb-1.5"
                  htmlFor="payment-description"
                >
                  Mô tả về phương thức thanh toán
                </label>
                <textarea
                  className="w-full p-2 rounded-lg border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark focus:border-primary focus:ring-primary/50 text-sm"
                  id="payment-description"
                  placeholder="Mô tả ngắn gọn về phương thức thanh toán"
                  rows={3}
                  name="description"
                  onChange={handleInputChange}
                  value={inputPaymentMethod.description}
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.description}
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

export default PaymentForm;
