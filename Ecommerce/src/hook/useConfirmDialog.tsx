import { ReactNode, useState } from "react";
import ConfirmDialog, {
  ConfirmDialogType,
} from "../components/common/ConfirmDialog";

interface UseConfirmDialogOptions {
  type: ConfirmDialogType;
  title?: string;
  message?: string | ReactNode;
  itemName?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  afterClose?: () => void;
}

export const useConfirmDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<UseConfirmDialogOptions | null>(null);

  const showConfirm = (opts: UseConfirmDialogOptions) => {
    setOptions(opts);
    setIsOpen(true);
  };

  const handleConfirm = async () => {
    if (!options) return;

    setLoading(true);
    try {
      await options.onConfirm();
      setIsOpen(false);
    } catch (error) {
      console.error("Confirm action failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (!loading) {
      setIsOpen(false);
    }
  };

  const ConfirmDialogComponent = options ? (
    <ConfirmDialog
      open={isOpen}
      type={options.type}
      title={options.title}
      message={options.message}
      itemName={options.itemName}
      confirmText={options.confirmText}
      cancelText={options.cancelText}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
      loading={loading}
      afterClose={options.afterClose}
    />
  ) : null;

  return {
    showConfirm,
    ConfirmDialogComponent,
    isOpen,
    loading,
  };
};
