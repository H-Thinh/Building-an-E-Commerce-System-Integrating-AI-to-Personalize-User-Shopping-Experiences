import { useEffect, useState } from "react";
import { FaRegCheckCircle } from "react-icons/fa";
import { MdWorkspacePremium } from "react-icons/md";
import { HiArrowTrendingUp, HiArrowTrendingDown } from "react-icons/hi2";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store/store";
import { getInfoUser } from "../../api/userApi";

interface PointHistoryItem {
  id: number;
  points: number;
  type: string;
  description: string | null;
  createdAt: string;
}

function PointPage() {
  const user = useSelector((state: RootState) => state.auth.user);

  const [pointHistory, setPointHistory] = useState<PointHistoryItem[]>([]);
  const [currentPoints, setCurrentPoints] = useState<number>(user?.points ?? 0);
  const [isLoading, setIsLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await getInfoUser();
        const data = res.data;
        if (data?.points !== undefined) setCurrentPoints(data.points);
        if (Array.isArray(data?.pointHistory)) {
          const sorted = [...data.pointHistory].sort(
            (a: PointHistoryItem, b: PointHistoryItem) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
          setPointHistory(sorted);
        }
      } catch (error) {
        console.error("Lỗi tải lịch sử điểm:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Tính tổng điểm tích lũy và đã dùng
  const totalEarned = pointHistory
    .filter((h) => h.points > 0)
    .reduce((sum, h) => sum + h.points, 0);

  const totalUsed = pointHistory
    .filter((h) => h.points < 0)
    .reduce((sum, h) => sum + Math.abs(h.points), 0);

  const displayedHistory = showAll ? pointHistory : pointHistory.slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between gap-3 p-4">
        <div className="flex min-w-72 flex-col gap-2">
          <h1 className="text-text-light-primary dark:text-text-dark-primary text-3xl md:text-4xl font-black leading-tight tracking-[-0.033em]">
            Điểm tích lũy
          </h1>
          <p className="text-text-light-secondary dark:text-text-dark-secondary text-base font-normal leading-normal">
            Theo dõi và quản lý điểm thưởng của bạn.
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tổng điểm hiện có */}
        <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center border border-border-light dark:border-border-dark">
          <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm font-medium">
            Điểm hiện có
          </p>
          <div className="flex items-center gap-2 mt-2">
            <MdWorkspacePremium className="!text-4xl text-primary" />
            <p className="text-4xl font-black text-text-light-primary dark:text-text-dark-primary">
              {currentPoints.toLocaleString("vi-VN")}
            </p>
          </div>
        </div>

        {/* Tổng điểm đã tích */}
        <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center border border-border-light dark:border-border-dark">
          <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm font-medium">
            Tổng điểm đã tích
          </p>
          <div className="flex items-center gap-2 mt-2">
            <HiArrowTrendingUp className="!text-3xl text-green-500" />
            <p className="text-3xl font-black text-green-600 dark:text-green-400">
              +{totalEarned.toLocaleString("vi-VN")}
            </p>
          </div>
        </div>

        {/* Tổng điểm đã dùng */}
        <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center border border-border-light dark:border-border-dark">
          <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm font-medium">
            Tổng điểm đã dùng
          </p>
          <div className="flex items-center gap-2 mt-2">
            <HiArrowTrendingDown className="!text-3xl text-red-500" />
            <p className="text-3xl font-black text-red-600 dark:text-red-400">
              -{totalUsed.toLocaleString("vi-VN")}
            </p>
          </div>
        </div>
      </div>

      {/* Quy đổi điểm */}
      <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 shadow-sm border border-border-light dark:border-border-dark">
        <h3 className="text-text-light-primary dark:text-text-dark-primary text-lg font-bold">
          Quy đổi điểm thưởng
        </h3>
        <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm mt-1">
          Sử dụng điểm của bạn để nhận các ưu đãi độc quyền khi đặt hàng.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-text-light-primary dark:text-text-dark-primary">
          <li className="flex items-center gap-2">
            <FaRegCheckCircle className="text-primary !text-xl flex-shrink-0" />
            <span>Mỗi <strong>10.000đ</strong> mua hàng = <strong>10 điểm</strong> tích lũy.</span>
          </li>
          <li className="flex items-center gap-2">
            <FaRegCheckCircle className="text-primary !text-xl flex-shrink-0" />
            <span>Điểm được cộng sau khi đơn hàng hoàn thành.</span>
          </li>
          <li className="flex items-center gap-2">
            <FaRegCheckCircle className="text-primary !text-xl flex-shrink-0" />
            <span>Dùng điểm để giảm giá trực tiếp khi thanh toán.</span>
          </li>
        </ul>
      </div>

      {/* Lịch sử điểm */}
      <div className="bg-card-light dark:bg-card-dark rounded-xl p-6 shadow-sm border border-border-light dark:border-border-dark">
        <div className="pb-4 border-b border-border-light dark:border-border-dark mb-4">
          <h2 className="text-text-light-primary dark:text-text-dark-primary text-xl font-bold">
            Lịch sử giao dịch điểm
          </h2>
          <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm mt-1">
            Theo dõi chi tiết các giao dịch tích và tiêu điểm của bạn.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
          </div>
        ) : pointHistory.length === 0 ? (
          <div className="text-center py-10">
            <MdWorkspacePremium className="text-5xl text-text-light-secondary dark:text-text-dark-secondary mx-auto mb-3 opacity-30" />
            <p className="text-text-light-secondary dark:text-text-dark-secondary text-sm">
              Chưa có giao dịch điểm nào
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-text-light-secondary dark:text-text-dark-secondary text-xs font-medium uppercase border-b border-border-light dark:border-border-dark">
                    <th className="py-3 pr-4 font-semibold">Ngày</th>
                    <th className="py-3 px-4 font-semibold">Mô tả</th>
                    <th className="py-3 pl-4 font-semibold text-right">Điểm</th>
                  </tr>
                </thead>
                <tbody className="text-text-light-primary dark:text-text-dark-primary text-sm">
                  {displayedHistory.map((item) => {
                    const isEarned = item.points > 0;
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark transition-colors"
                      >
                        <td className="py-4 pr-4 whitespace-nowrap text-text-light-secondary dark:text-text-dark-secondary">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {isEarned ? (
                              <HiArrowTrendingUp className="text-green-500 flex-shrink-0" />
                            ) : (
                              <HiArrowTrendingDown className="text-red-500 flex-shrink-0" />
                            )}
                            <span>{item.description || (isEarned ? "Tích điểm" : "Sử dụng điểm")}</span>
                          </div>
                        </td>
                        <td className={`py-4 pl-4 text-right font-bold ${isEarned ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                          {isEarned ? "+" : ""}{item.points.toLocaleString("vi-VN")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pointHistory.length > 5 && (
              <div className="flex justify-center pt-6">
                <button
                  onClick={() => setShowAll((prev) => !prev)}
                  className="flex cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-6 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark text-text-light-primary dark:text-text-dark-primary text-sm font-bold leading-normal tracking-[0.015em] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  {showAll ? "Thu gọn" : `Xem thêm (${pointHistory.length - 5})`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default PointPage;
