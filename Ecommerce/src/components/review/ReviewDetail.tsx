import { Modal } from "antd";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { FaRegCheckCircle } from "react-icons/fa";
import { FaStar } from "react-icons/fa6";
import { IoIosInformationCircleOutline, IoMdClose } from "react-icons/io";
import { MdDeleteOutline, MdOutlineSchedule } from "react-icons/md";
import { IoSend } from "react-icons/io5";

import {
  getReviewById,
  moderateReview,
  replyToReview,
  deleteReview,
} from "../../api/reviewApi";

import { ReviewDetailType } from "../../types/ReviewType";
import { RootState } from "../../redux/auth/authStore";
import { useToast } from "../../hook/useToast";
import { useConfirmDialog } from "../../hook/useConfirmDialog";

interface ReviewDetailProps {
  reviewId: number | null;
  setReviewId: React.Dispatch<React.SetStateAction<number | null>>;
  isShowReviewDetail: boolean;
  setIsShowReviewDetail: React.Dispatch<React.SetStateAction<boolean>>;
  onReload: () => void;
}

function ReviewDetail({
  reviewId,
  isShowReviewDetail,
  setIsShowReviewDetail,
  setReviewId,
  onReload,
}: ReviewDetailProps) {
  const { showToast } = useToast();
  const { showConfirm, ConfirmDialogComponent } = useConfirmDialog();

  const [dataReviewDetail, setDataReviewDetail] = useState<ReviewDetailType | null>(null);
  const [inputReply, setInputReply] = useState<{ admin: string }>({ admin: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof inputReply, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const account = useSelector((state: RootState) => state.auth.user);

  const handleGetDataReviewDetail = async (id: number) => {
    try {
      const resReview = await getReviewById(id);
      setDataReviewDetail(resReview.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!reviewId) return;
    handleGetDataReviewDetail(reviewId);
  }, [reviewId]);

  const handleClose = () => {
    setIsShowReviewDetail(false);
    setReviewId(null);
    setDataReviewDetail(null);
    setInputReply({ admin: "" });
    setErrors({});
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const time = date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const day = date.toLocaleDateString("vi-VN");
    return `Đăng lúc ${time} - ${day}`;
  };

  const handleReplyReview = async (id: number) => {
    if (!account) return;

    const newErrors: Partial<typeof errors> = {};
    if (!inputReply.admin.trim()) {
      newErrors.admin = "Vui lòng nhập câu trả lời";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      await replyToReview(id, {
        adminId: account.userId,
        content: inputReply.admin,
      });
      showToast("Phản hồi đánh giá thành công", "success");
      setInputReply({ admin: "" });
      handleGetDataReviewDetail(id);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Phản hồi thất bại", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModerateReview = async (id: number, status: "APPROVED" | "REJECTED") => {
    if (!account) return;
    try {
      await moderateReview(id, {
        adminId: account.userId,
        status,
      });
      const label = status === "APPROVED" ? "Duyệt" : "Từ chối";
      showToast(`${label} đánh giá thành công`, "success");
      handleGetDataReviewDetail(id);
      onReload();
    } catch (error: any) {
      showToast(error.response?.data?.message || "Thao tác thất bại", "error");
    }
  };

  const handleDeleteReview = (id: number) => {
    showConfirm({
      type: "delete",
      title: "Xóa đánh giá",
      message: "Bạn có chắc chắn muốn xóa đánh giá này? Hành động này không thể hoàn tác.",
      onConfirm: async () => {
        await deleteReview(id);
        showToast("Xóa đánh giá thành công", "success");
        handleClose();
        onReload();
      },
    });
  };

  if (!dataReviewDetail) return null;

  return (
    <>
      <Modal
        width="700px"
        open={isShowReviewDetail}
        closable={false}
        onCancel={handleClose}
        footer={null}
      >
        <div className="relative z-10 w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Chi tiết đánh giá</h2>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              <IoMdClose size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {/* User & Product */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                <img className="w-12 h-12 rounded-full object-cover ring-2 ring-white dark:ring-gray-600" src={dataReviewDetail.user.avatar} alt="" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Khách hàng</p>
                  <p className="text-base font-semibold text-gray-800 dark:text-white">{dataReviewDetail.user.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                <img className="w-12 h-12 rounded-lg object-cover ring-2 ring-white dark:ring-gray-600" src={dataReviewDetail.product.imageProduct} alt="" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Sản phẩm</p>
                  <p className="text-base font-semibold text-gray-800 dark:text-white">{dataReviewDetail.product.name}</p>
                </div>
              </div>
            </div>

            {/* Rating & Content */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar key={star} size={20} className={star <= dataReviewDetail.rating ? "text-yellow-400" : "text-gray-300"} />
                ))}
                <span className="text-lg font-bold text-gray-800 dark:text-white">{dataReviewDetail.rating}/5</span>
              </div>
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                <MdOutlineSchedule className="mr-1" />
                {formatDate(dataReviewDetail.createdAt)}
              </div>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">{dataReviewDetail.content}</p>
            </div>

            {/* Images */}
            {dataReviewDetail.images.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-white mb-3 uppercase tracking-wide">Hình ảnh thực tế</h3>
                <div className="grid grid-cols-4 gap-3">
                  {dataReviewDetail.images.map((image, i) => (
                    <div key={i} className="relative group cursor-pointer overflow-hidden rounded-lg aspect-square">
                      <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" src={image} alt="" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reply */}
            {dataReviewDetail.shopReply ? (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 mb-2">
                  <IoIosInformationCircleOutline className="text-slate-500 text-sm" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phản hồi từ cửa hàng</span>
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{dataReviewDetail.shopReply}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-gray-800 dark:text-white uppercase tracking-wide">
                  Phản hồi từ cửa hàng
                </label>
                <textarea
                  className="block w-full px-4 py-3 text-gray-800 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder-gray-400 dark:text-white outline-none"
                  placeholder="Nhập nội dung phản hồi khách hàng tại đây..."
                  rows={4}
                  value={inputReply.admin}
                  onChange={(e) => {
                    setErrors((prev) => ({ ...prev, admin: "" }));
                    setInputReply((prev) => ({ ...prev, admin: e.target.value }));
                  }}
                />
                {errors.admin && <p className="text-red-500 text-sm font-medium">{errors.admin}</p>}
                <button
                  onClick={() => handleReplyReview(dataReviewDetail.id)}
                  disabled={isSubmitting}
                  className="flex items-center px-8 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 font-semibold shadow-lg transition-all disabled:opacity-50"
                >
                  <IoSend className="mr-2 text-lg" />
                  {isSubmitting ? "Đang gửi..." : "Trả lời"}
                </button>
              </div>
            )}
          </div>

          {/* Footer actions */}
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-3 items-center justify-end">
            {/* Xóa */}
            <button
              onClick={() => handleDeleteReview(dataReviewDetail.id)}
              className="flex items-center px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-all mr-auto"
            >
              <MdDeleteOutline className="mr-2 text-lg" />
              Xóa
            </button>

            {/* Duyệt / Từ chối */}
            {dataReviewDetail.status === "PENDING" && (
              <>
                <button
                  onClick={() => handleModerateReview(dataReviewDetail.id, "REJECTED")}
                  className="flex items-center px-6 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-all"
                >
                  Từ chối
                </button>
                <button
                  onClick={() => handleModerateReview(dataReviewDetail.id, "APPROVED")}
                  className="flex items-center px-8 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 font-semibold shadow-lg transition-all"
                >
                  <FaRegCheckCircle className="mr-2 text-lg" />
                  Duyệt đánh giá
                </button>
              </>
            )}

            {dataReviewDetail.status === "APPROVED" && (
              <span className="px-4 py-2 rounded-xl bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-sm font-semibold">
                ✓ Đã duyệt
              </span>
            )}

            {dataReviewDetail.status === "REJECTED" && (
              <span className="px-4 py-2 rounded-xl bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-sm font-semibold">
                ✗ Đã từ chối
              </span>
            )}
          </div>
        </div>
      </Modal>

      {ConfirmDialogComponent}
    </>
  );
}

export default ReviewDetail;
