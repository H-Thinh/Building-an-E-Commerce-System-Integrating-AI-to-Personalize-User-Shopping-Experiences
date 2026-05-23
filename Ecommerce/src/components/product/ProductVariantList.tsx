import { useEffect, useRef, useState } from "react";

import { ProductVariantType } from "../../types/ProductType";
import { useToast } from "../../hook/useToast";
import {
  getAllProductVariants,
  deleteProductVariantById,
  updateProductVariantById,
} from "../../api/productApi";
import ButtonIconEdit from "../common/ButtonIconEdit";
import ButtonIconDelete from "../common/ButtonIconDelete";
import { Modal } from "antd";
import { useConfirmDialog } from "../../hook/useConfirmDialog";
import { MdCloudUpload } from "react-icons/md";
import { getAllColors } from "../../api/colorApi";
import { getAllSizes } from "../../api/sizeApi";
import { ColorType } from "../../types/ColorType";
import { SizeType } from "../../types/SizeType";
import { UploadFile } from "../../types/UploadType";

interface ProductVariantListProps {
  idVar: number;
  refreshTrigger?: number;
}

function ProductVariantList({ idVar, refreshTrigger }: ProductVariantListProps) {
  const { showToast } = useToast();
  const { showConfirm, ConfirmDialogComponent } = useConfirmDialog();

  const [dataProductVariants, setDataProductVariants] = useState<ProductVariantType[]>([]);

  // ── Edit modal state ──────────────────────────────────────────────
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariantType | null>(null);
  const [editStock, setEditStock] = useState<number>(0);
  const [editColorId, setEditColorId] = useState<number>(0);
  const [editSizeId, setEditSizeId] = useState<number>(0);
  const [editImage, setEditImage] = useState<UploadFile | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [dataColors, setDataColors] = useState<ColorType[]>([]);
  const [dataSizes, setDataSizes] = useState<SizeType[]>([]);
  const imageRefEdit = useRef<HTMLInputElement | null>(null);

  const getDataVariants = async () => {
    try {
      const resVariants = await getAllProductVariants(idVar);
      setDataProductVariants(resVariants.data);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Tải danh sách biến thể thất bại", "error");
    }
  };

  const getColorsAndSizes = async () => {
    try {
      const [resColors, resSizes] = await Promise.all([getAllColors(), getAllSizes()]);
      setDataColors(resColors.data);
      setDataSizes(resSizes.data);
    } catch {}
  };

  useEffect(() => {
    if (!idVar) return;
    getDataVariants();
    getColorsAndSizes();
  }, [idVar, refreshTrigger]);

  // ── Delete ────────────────────────────────────────────────────────
  const handleDeleteVariant = (variantId: number, variantName: string) => {
    showConfirm({
      type: "delete",
      title: "Xóa biến thể",
      message: `Bạn có chắc chắn muốn xóa biến thể "${variantName}"? Hành động này không thể hoàn tác.`,
      onConfirm: async () => {
        await deleteProductVariantById(idVar, variantId);
        showToast("Xóa biến thể thành công!", "success");
        await getDataVariants();
      },
    });
  };

  // ── Open edit modal ───────────────────────────────────────────────
  const handleOpenEdit = (variant: ProductVariantType) => {
    setEditingVariant(variant);
    setEditStock(variant.stock);
    setEditColorId(0);
    setEditSizeId(0);
    setEditImage(null);
    setIsEditOpen(true);
  };

  // ── Submit edit ───────────────────────────────────────────────────
  const handleSubmitEdit = async () => {
    if (!editingVariant) return;
    if (editStock <= 0) {
      showToast("Số lượng phải lớn hơn 0", "error");
      return;
    }
    try {
      setIsSubmittingEdit(true);
      const formData = new FormData();
      formData.append("stock", String(editStock));
      if (editColorId) formData.append("colorId", String(editColorId));
      if (editSizeId) formData.append("sizeId", String(editSizeId));
      if (editImage?.file) formData.append("variantCover", editImage.file);

      await updateProductVariantById(idVar, editingVariant.id, formData);
      showToast("Cập nhật biến thể thành công!", "success");
      setIsEditOpen(false);
      setEditingVariant(null);
      await getDataVariants();
    } catch (error: any) {
      showToast(error.response?.data?.message || "Cập nhật thất bại", "error");
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const inputClass = "w-full p-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm";

  return (
    <>
      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
        <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-start items-center">
          <h2 className="text-lg font-semibold">Danh sách biến thể ({dataProductVariants.length})</h2>
        </div>
        <div className="grid grid-cols-12 gap-4 p-4 bg-background-light/50 dark:bg-background-dark/50 text-xs font-semibold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider border-b border-border-light dark:border-border-dark">
          <div className="col-span-5">Biến thể</div>
          <div className="col-span-3 text-center">Tồn kho</div>
          <div className="col-span-4 text-right">Hành động</div>
        </div>
        {dataProductVariants.length === 0 ? (
          <div className="p-8 text-center text-text-muted-light dark:text-text-muted-dark text-sm">
            Chưa có biến thể nào
          </div>
        ) : (
          dataProductVariants.map((variant) => (
            <div
              key={variant.id}
              className="group grid grid-cols-12 gap-4 p-4 items-center border-b border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark/30 transition-colors"
            >
              <div className="col-span-5 flex items-center gap-3">
                <div className="relative size-12 flex-shrink-0">
                  <img
                    src={variant.image_url}
                    className="bg-center bg-no-repeat w-full h-full bg-cover rounded-lg border border-border-light dark:border-border-dark"
                    alt=""
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: variant.hex_color }}
                      className="size-3 rounded-full ring-1 ring-offset-1 ring-border-light dark:ring-border-dark"
                    />
                    <p className="font-medium text-text-light dark:text-text-dark">
                      {variant.name_color}
                    </p>
                  </div>
                  <p className="text-xs text-text-muted-light dark:text-text-muted-dark mt-0.5">
                    Size: {variant.symbol_size}
                  </p>
                </div>
              </div>
              <div className="col-span-3 text-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  {variant.stock}
                </span>
              </div>
              <div className="col-span-4 flex justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                <ButtonIconEdit onClick={() => handleOpenEdit(variant)} />
                <ButtonIconDelete
                  onClick={() =>
                    handleDeleteVariant(
                      variant.id,
                      `${variant.name_color} - ${variant.symbol_size}`,
                    )
                  }
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        open={isEditOpen}
        onCancel={() => { setIsEditOpen(false); setEditingVariant(null); }}
        footer={null}
        closable={false}
        title={null}
        width={480}
      >
        <div className="p-2">
          <h3 className="text-lg font-bold mb-4">
            Sửa biến thể: {editingVariant?.name_color} - {editingVariant?.symbol_size}
          </h3>
          <div className="space-y-4">
            {/* Stock */}
            <div>
              <label className="text-sm font-medium mb-1 block">Số lượng *</label>
              <input
                className={inputClass}
                type="number"
                min={0}
                value={editStock}
                onChange={(e) => setEditStock(Number(e.target.value))}
              />
            </div>

            {/* Color */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Đổi màu sắc <span className="text-text-muted-light dark:text-text-muted-dark text-xs">(để trống nếu không đổi)</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {dataColors.map((color) => (
                  <label key={color.id} className="cursor-pointer relative group">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="editColorId"
                      value={color.id}
                      checked={editColorId === color.id}
                      onChange={() => setEditColorId(color.id)}
                    />
                    <div
                      className="size-8 rounded-full peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-primary transition-all hover:scale-110"
                      style={{ backgroundColor: color.hex }}
                    />
                  </label>
                ))}
                {editColorId > 0 && (
                  <button
                    onClick={() => setEditColorId(0)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Bỏ chọn
                  </button>
                )}
              </div>
            </div>

            {/* Size */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Đổi kích cỡ <span className="text-text-muted-light dark:text-text-muted-dark text-xs">(để trống nếu không đổi)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {dataSizes.map((size) => (
                  <label key={size.id} className="cursor-pointer">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="editSizeId"
                      value={size.id}
                      checked={editSizeId === size.id}
                      onChange={() => setEditSizeId(size.id)}
                    />
                    <div className="min-w-[42px] px-2 h-8 rounded border border-border-light dark:border-border-dark flex items-center justify-center text-xs font-medium peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary hover:border-primary transition-all cursor-pointer">
                      {size.symbol}
                    </div>
                  </label>
                ))}
                {editSizeId > 0 && (
                  <button
                    onClick={() => setEditSizeId(0)}
                    className="text-xs text-red-500 hover:underline self-center"
                  >
                    Bỏ chọn
                  </button>
                )}
              </div>
            </div>

            {/* Image */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Đổi ảnh <span className="text-text-muted-light dark:text-text-muted-dark text-xs">(để trống nếu không đổi)</span>
              </label>
              <div
                onClick={() => imageRefEdit.current?.click()}
                className="w-20 h-20 rounded-lg border-2 border-dashed border-border-light dark:border-border-dark flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden"
              >
                {editImage ? (
                  <img src={editImage.preview} className="w-full h-full object-cover" alt="" />
                ) : editingVariant?.image_url ? (
                  <img src={editingVariant.image_url} className="w-full h-full object-cover" alt="" />
                ) : (
                  <MdCloudUpload size={24} className="text-text-muted-light" />
                )}
              </div>
              <input
                ref={imageRefEdit}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      if (ev.target?.result) {
                        setEditImage({ file, preview: ev.target.result as string, isOld: false });
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => { setIsEditOpen(false); setEditingVariant(null); }}
              className="flex-1 py-2.5 rounded-lg border border-border-light dark:border-border-dark text-sm font-medium hover:bg-background-light dark:hover:bg-background-dark transition-colors"
            >
              Hủy
            </button>
            <button
              onClick={handleSubmitEdit}
              disabled={isSubmittingEdit}
              className="flex-1 py-2.5 rounded-lg bg-primary text-slate-900 text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {isSubmittingEdit ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </div>
      </Modal>

      {ConfirmDialogComponent}
    </>
  );
}

export default ProductVariantList;
