import { Modal } from "antd";
import { ReactNode } from "react";
import { MdLockOutline, MdLockOpen } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import { IoMdWarning } from "react-icons/io";

export type ConfirmDialogType = "delete" | "lock" | "unlock" | "warning";

interface ConfirmDialogProps {
  open: boolean;
  type: ConfirmDialogType;
  title?: string;
  message?: string | ReactNode;
  itemName?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  confirmText?: string;
  cancelText?: string;
  afterClose?: () => void;
}

const ConfirmDialog = ({
  open,
  type,
  title,
  message,
  itemName,
  onConfirm,
  onCancel,
  loading = false,
  confirmText,
  cancelText = "Hủy",
  afterClose,
}: ConfirmDialogProps) => {
  const config = {
    delete: {
      icon: <RiDeleteBin6Line className="text-5xl text-danger" />,
      defaultTitle: "Xác nhận xóa",
      defaultMessage: itemName
        ? itemName
        : "Bạn có chắc chắn muốn xóa mục này?",
      defaultConfirmText: "Xóa",
      confirmButtonClass: "bg-danger hover:bg-danger/90",
    },
    lock: {
      icon: <MdLockOutline className="text-5xl text-warning" />,
      defaultTitle: "Xác nhận khóa",
      defaultMessage: itemName
        ? itemName
        : "Bạn có chắc chắn muốn khóa mục này?",
      defaultConfirmText: "Khóa",
      confirmButtonClass: "bg-warning hover:bg-warning/90",
    },
    unlock: {
      icon: <MdLockOpen className="text-5xl text-success" />,
      defaultTitle: "Xác nhận mở khóa",
      defaultMessage: itemName
        ? itemName
        : "Bạn có chắc chắn muốn mở khóa mục này?",
      defaultConfirmText: "Mở khóa",
      confirmButtonClass: "bg-success hover:bg-success/90",
    },
    warning: {
      icon: <IoMdWarning className="text-5xl text-warning" />,
      defaultTitle: "Cảnh báo",
      defaultMessage: "Bạn có chắc chắn muốn thực hiện hành động này?",
      defaultConfirmText: "Xác nhận",
      confirmButtonClass: "bg-primary hover:bg-primary/90",
    },
  };

  const currentConfig = config[type];

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      footer={null}
      centered
      width={450}
      closeIcon={null}
      afterClose={afterClose}
      className="confirm-dialog"
    >
      <div className="flex flex-col items-center text-center p-4">
        <div className="mb-4">{currentConfig.icon}</div>

        <h3 className="text-xl font-bold text-dark-text dark:text-white mb-3">
          {title || currentConfig.defaultTitle}
        </h3>

        <div className="text-gray-600 dark:text-gray-300 mb-6">
          {message || currentConfig.defaultMessage}
        </div>

        <div className="flex gap-3 w-full">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-dark-text dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 rounded-lg text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium ${currentConfig.confirmButtonClass}`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                Đang xử lý...
              </span>
            ) : (
              confirmText || currentConfig.defaultConfirmText
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
