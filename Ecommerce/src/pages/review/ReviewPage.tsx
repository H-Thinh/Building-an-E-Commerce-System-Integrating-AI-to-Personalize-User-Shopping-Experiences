import Header from "../../components/common/Header";

import { IoSearchSharp } from "react-icons/io5";

import ReviewList from "../../components/review/ReviewList";
import { FaStar } from "react-icons/fa6";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import { useToast } from "../../hook/useToast";

import { getAllReviews } from "../../api/reviewApi";
import { ReviewType } from "../../types/ReviewType";

function ReviewPage() {
  const { showToast } = useToast();

  const [isShowStar, setIsShowStar] = useState(true);
  const [rating, setRating] = useState<number | null>(null);
  const [page, setPage] = useState<number>(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const [dataReviews, setDataReviews] = useState<ReviewType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const limitReviews = 10;

  const [inputSearch, setInputSearch] = useState<{ searchReview: string }>({
    searchReview: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getDataAllReviews = async (search?: string) => {
    try {
      setIsLoading(true);
      const resReviews = await getAllReviews(limitReviews, page, search);
      setDataReviews(resReviews.data || []);
      setTotalReviews(resReviews.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi tải đánh giá", "error");
      setDataReviews([]);
      setTotalReviews(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllReviews();
  }, [page]);

  function handleSearchReview(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setInputSearch((prev) => ({ ...prev, searchReview: value }));

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setPage(1);
      getDataAllReviews(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header
        title="Quản lý đánh giá"
        content="Quản lý tất cả đánh giá của người dùng"
      />
      <div className="mt-8">
        <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <div className="p-6 border-b border-border-light dark:border-border-dark">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <label className="relative flex-1 w-full sm:max-w-xs">
                <IoSearchSharp className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light dark:text-text-muted-dark" />
                <input
                  value={inputSearch.searchReview}
                  onChange={handleSearchReview}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark"
                  placeholder="Tìm theo khách / sản phẩm..."
                />
              </label>
              <div className="flex items-center gap-2">
                <select className="p-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm">
                  <option>Tất cả trạng thái</option>
                  <option>Chờ duyệt</option>
                  <option>Đã duyệt</option>
                  <option>Đã từ chối</option>
                </select>
                <div className="relative">
                  <button
                    onClick={() => setIsShowStar((prev) => !prev)}
                    className="p-2 border rounded-lg flex items-center gap-2"
                  >
                    {rating ?? "Sao"} <FaStar className="text-yellow-400" />
                  </button>
                  <ul className={`${isShowStar ? "hidden" : ""} absolute bg-white shadow rounded mt-2 z-10`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <li
                        onClick={() => {
                          setIsShowStar(true);
                          setRating((prev) => (prev === star ? null : star));
                        }}
                        key={star}
                        className="p-2 flex items-center gap-2 hover:bg-gray-100 cursor-pointer"
                      >
                        {star} <FaStar className="text-yellow-400" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">Đang tải...</p>
            </div>
          ) : dataReviews.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-text-muted-light dark:text-text-muted-dark">
                {inputSearch.searchReview ? "Không tìm thấy đánh giá nào" : "Chưa có đánh giá nào"}
              </p>
            </div>
          ) : (
            <>
              <ReviewList
                dataReviews={dataReviews}
                onReload={() => getDataAllReviews(inputSearch.searchReview || undefined)}
              />
              <div className="p-6 flex flex-col sm:flex-row items-center justify-between">
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                  Hiển thị{" "}
                  <span className="font-medium">{(page - 1) * limitReviews + 1}</span>{" "}
                  -{" "}
                  <span className="font-medium">{Math.min(page * limitReviews, totalReviews)}</span>{" "}
                  trên <span className="font-medium">{totalReviews}</span> đánh giá
                </p>
                <Pagination
                  current={page}
                  total={totalReviews}
                  pageSize={limitReviews}
                  onChange={(e) => setPage(e)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default ReviewPage;
