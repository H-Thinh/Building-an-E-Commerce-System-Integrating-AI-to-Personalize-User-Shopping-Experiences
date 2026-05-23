import { FaStar } from "react-icons/fa6";
import { TbArrowForward } from "react-icons/tb";

import { useState } from "react";

import { ReviewType } from "../../types/ReviewType";
import ReviewDetail from "./ReviewDetail";
import { useConfirmDialog } from "../../hook/useConfirmDialog";
import { deleteReview } from "../../api/reviewApi";
import { useToast } from "../../hook/useToast";

interface ReviewListProps {
  dataReviews: ReviewType[];
  onReload: () => void;
}

function ReviewList({ dataReviews, onReload }: ReviewListProps) {
  const { showToast } = useToast();
  const { showConfirm, ConfirmDialogComponent } = useConfirmDialog();

  const [reviewId, setReviewId] = useState<number | null>(null);
  const [isShowReviewDetail, setIsShowReviewDetail] = useState(false);

  const reviewStatusConfig = {
    PENDING: {
      label: "Chờ duyệt",
      className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    },
    APPROVED: {
      label: "Đã duyệt",
      className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    },
    REJECTED: {
      label: "Đã từ chối",
      className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    },
  };

  const handleDeleteReview = (id: number, productName: string) => {
    showConfirm({
      type: "delete",
      title: "Xóa đánh giá",
      message: `Bạn có chắc chắn muốn xóa đánh giá của sản phẩm "${productName}"? Hành động này không thể hoàn tác.`,
      onConfirm: async () => {
        await deleteReview(id);
        showToast("Xóa đánh giá thành công", "success");
        onReload();
      },
    });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-muted-light dark:text-text-muted-dark">
            <th className="py-3 px-4 font-medium">Khách hàng</th>
            <th className="py-3 px-4 font-medium">Sản phẩm</th>
            <th className="py-3 px-4 font-medium">Đánh giá</th>
            <th className="py-3 px-4 font-medium">Trạng thái</th>
            <th className="py-3 px-4 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {dataReviews.map((review) => (
            <tr key={review.id} className="border-b border-border-light dark:border-border-dark">
              <td className="py-3 px-4 font-medium">{review.user.name}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <img
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    src={review.product.imageProduct}
                    alt={review.product.name}
                  />
                  <p className="line-clamp-2">{review.product.name}</p>
                </div>
              </td>
              <td className="py-3 px-4" style={{ maxWidth: 320 }}>
                <span className="flex items-center mb-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      size={14}
                      className={star <= review.rating ? "text-yellow-400" : "text-gray-300"}
                    />
                  ))}
                  <span className="ml-1 text-xs text-text-muted-light dark:text-text-muted-dark">
                    ({review.rating})
                  </span>
                </span>
                <p className="text-xs text-text-muted-light dark:text-text-muted-dark line-clamp-2">
                  {review.content}
                </p>
              </td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${reviewStatusConfig[review.status].className}`}>
                  {reviewStatusConfig[review.status].label}
                </span>
              </td>
              <td className="py-3 px-4 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => {
                      setIsShowReviewDetail(true);
                      setReviewId(review.id);
                    }}
                    title="Xem chi tiết"
                    className="p-1.5 rounded-full hover:bg-primary/20 transition-colors"
                  >
                    <TbArrowForward className="text-lg" />
                  </button>
                  <button
                    onClick={() => handleDeleteReview(review.id, review.product.name)}
                    title="Xóa đánh giá"
                    className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ReviewDetail
        reviewId={reviewId}
        setReviewId={setReviewId}
        isShowReviewDetail={isShowReviewDetail}
        setIsShowReviewDetail={setIsShowReviewDetail}
        onReload={onReload}
      />

      {ConfirmDialogComponent}
    </div>
  );
}

export default ReviewList;
