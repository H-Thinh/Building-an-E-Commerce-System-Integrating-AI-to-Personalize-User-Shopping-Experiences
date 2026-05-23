import { Modal } from "antd";
import HeaderPage from "../common/Header";
import Button from "../common/Button";
import { ChangeEvent, useState } from "react";
import { CreateColor } from "../../types/ColorType";
import { CreateSize } from "../../types/SizeType";
import { useToast } from "../../hook/useToast";
import { createColor } from "../../api/colorApi";
import { createSize } from "../../api/sizeApi";

interface ColorOrSizeFormProps {
  isOpenModal: boolean;
  setIsOpenModal: React.Dispatch<React.SetStateAction<boolean>>;
  formType: 'color' | 'size'; // Xác định loại form: màu hoặc kích cỡ
  onSuccess?: () => void; // Callback khi tạo thành công để refresh danh sách
}

function ColorOrSizeForm({
  isOpenModal,
  setIsOpenModal,
  formType,
  onSuccess,
}: ColorOrSizeFormProps) {
  console.log('ColorOrSizeForm - formType:', formType);
  const { showToast } = useToast();

  const [inputColor, setInputColor] = useState<CreateColor>({
    hex: "",
    name: "",
  });

  const [inputSize, setInputSize] = useState<CreateSize>({
    symbol: "",
    name: "",
  });

  const [errorsSize, setErrorsSize] = useState<
    Partial<Record<keyof typeof inputSize, string>>
  >({});

  const [errorsColor, setErrorsColor] = useState<
    Partial<Record<keyof typeof inputColor, string>>
  >({});

  function handleInputChangeColor(e: ChangeEvent<HTMLInputElement>) {
    setInputColor((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }
  function handleInputChangeSize(e: ChangeEvent<HTMLInputElement>) {
    setInputSize((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const handleSubmitColor = async () => {
    try {
      const newErrors: Partial<typeof errorsColor> = {};

      if (!inputColor.name) {
        newErrors.name = "Vui lòng nhập tên của sản phẩm nhỏ";
      }

      if (!inputColor.hex) {
        newErrors.hex = "Vui lòng chọn màu cho sản phẩm nhỏ";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrorsColor(newErrors);
        return;
      }

      const data: CreateColor = {
        hex: inputColor.hex,
        name: inputColor.name,
      };

      const resColor = await createColor(data);
      console.log('Tạo màu thành công:', resColor);
      showToast("Tạo màu thành công!", "success");
      
      // Reset form và đóng modal
      setInputColor({ hex: "", name: "" });
      setErrorsColor({});
      setIsOpenModal(false);
      
      // Gọi callback để refresh danh sách
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Lỗi tạo màu:', error);
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  const handleSubmitSize = async () => {
    try {
      const newErrors: Partial<typeof errorsSize> = {};

      if (!inputSize.name) {
        newErrors.name = "Vui lòng nhập tên kích cỡ của sản phẩm nhỏ";
      }

      if (!inputSize.symbol) {
        newErrors.symbol = "Vui lòng nhập kí hiệu cho sản phẩm nhỏ";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrorsSize(newErrors);
        return;
      }

      const data: CreateSize = {
        symbol: inputSize.symbol,
        name: inputSize.name,
      };

      const resSize = await createSize(data);
      console.log('Tạo kích cỡ thành công:', resSize);
      showToast("Tạo kích cỡ thành công!", "success");
      
      // Reset form và đóng modal
      setInputSize({ symbol: "", name: "" });
      setErrorsSize({});
      setIsOpenModal(false);
      
      // Gọi callback để refresh danh sách
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Lỗi tạo kích cỡ:', error);
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  return (
    <Modal
      open={isOpenModal}
      footer={null}
      closable={false}
      width={"auto"}
      onCancel={() => setIsOpenModal(false)}
    >
      <HeaderPage
        title={formType === 'color' ? "Thêm màu mới" : "Thêm kích cỡ mới"}
        content={formType === 'color' 
          ? "Điền thông tin dưới đây để tạo màu mới" 
          : "Điền thông tin dưới đây để tạo kích cỡ mới"
        }
        component={
          <Button
            title="Hủy"
            onClick={() => setIsOpenModal(false)}
            className="border border-border-light dark:border-border-dark font-semibold text-sm hover:bg-primary/20"
          />
        }
      />
      <div className="mt-12 p-6 bg-card-light dark:bg-card-dark rounded-xl border border-dashed border-border-light dark:border-border-dark">
        {formType === 'color' ? (
          // Form thêm màu
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-text-light dark:text-text-dark">
              🎨 Thông tin màu sắc
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-text-light dark:text-text-dark">
                  Chọn màu <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-4">
                  <input
                    className="size-16 rounded-lg border-2 border-border-light dark:border-border-dark p-1 cursor-pointer bg-transparent hover:scale-105 transition-transform"
                    type="color"
                    name="hex"
                    onChange={handleInputChangeColor}
                    value={inputColor.hex}
                  />
                  <input
                    className="w-32 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary font-mono"
                    type="text"
                    name="hex"
                    placeholder="#000000"
                    onChange={handleInputChangeColor}
                    value={inputColor.hex}
                  />
                </div>
                {errorsColor.hex && (
                  <p className="text-red-500 text-xs mt-1">{errorsColor.hex}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-text-light dark:text-text-dark">
                  Tên màu <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  placeholder="VD: Xanh Neon, Đỏ Đô, Vàng Chanh..."
                  type="text"
                  name="name"
                  onChange={handleInputChangeColor}
                  value={inputColor.name}
                />
                {errorsColor.name && (
                  <p className="text-red-500 text-xs mt-1">{errorsColor.name}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsOpenModal(false)}
                  className="px-6 py-2.5 border border-border-light dark:border-border-dark text-text-light dark:text-text-dark text-sm font-semibold rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSubmitColor}
                  className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-lg hover:opacity-90 transition-opacity shadow-lg"
                >
                  💾 Lưu màu
                </button>
              </div>
            </div>
          </div>
        ) : (
          // Form thêm kích cỡ
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-text-light dark:text-text-dark">
              📏 Thông tin kích cỡ
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-text-light dark:text-text-dark">
                  Ký hiệu size <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary font-bold uppercase"
                  placeholder="VD: S, M, L, XL, XXL, XXXL..."
                  type="text"
                  name="symbol"
                  onChange={handleInputChangeSize}
                  value={inputSize.symbol}
                />
                {errorsSize.symbol && (
                  <p className="text-red-500 text-xs mt-1">{errorsSize.symbol}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-text-light dark:text-text-dark">
                  Tên kích cỡ <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  placeholder="VD: Size S, Size M, Size L..."
                  type="text"
                  name="name"
                  onChange={handleInputChangeSize}
                  value={inputSize.name}
                />
                {errorsSize.name && (
                  <p className="text-red-500 text-xs mt-1">{errorsSize.name}</p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => setIsOpenModal(false)}
                  className="px-6 py-2.5 border border-border-light dark:border-border-dark text-text-light dark:text-text-dark text-sm font-semibold rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSubmitSize}
                  className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-lg hover:opacity-90 transition-opacity shadow-lg"
                >
                  💾 Lưu kích cỡ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default ColorOrSizeForm;
