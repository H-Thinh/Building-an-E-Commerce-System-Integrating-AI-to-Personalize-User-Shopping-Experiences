import { IoMdAdd } from "react-icons/io";

import Header from "../../components/common/Header";
import OrderList from "../../components/order/OrderList";
import Button from "../../components/common/Button";
import OrderCreateForm from "../../components/order/OrderCreateForm";
import SearchInput from "../../components/common/SearchInput";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import { useToast } from "../../hook/useToast";

import { getAllOrders } from "../../api/orderApi";
import { OrderType } from "../../types/OrderType";

function OrderPage() {
  const { showToast } = useToast();

  const [isOpenModal, setIsOpenModal] = useState(false);

  const [page, setPage] = useState<number>(1);

  const [totalOrders, setTotalOrders] = useState(0);

  const limitOrders = 10;

  const [inputSearch, setInputSearch] = useState<{ searchOrder: string }>({
    searchOrder: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [dataOrders, setDataOrders] = useState<OrderType[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const getDataAllOrders = async (search?: string) => {
    try {
      setIsLoading(true);
      const resOrders = await getAllOrders(limitOrders, page, search);
      setDataOrders(resOrders.data || []);
      setTotalOrders(resOrders.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataOrders([]);
      setTotalOrders(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllOrders();
  }, [page]);

  function handleSearchOrder(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;

    setInputSearch((prev) => ({
      ...prev,
      searchOrder: value,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPage(1); // Reset về trang 1 khi search
      getDataAllOrders(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header title="Đơn hàng" content="Quản lý tất cả đơn hàng" />
      <div className="mt-8">
        <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <div className="p-6 border-b border-border-light dark:border-border-dark">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <SearchInput
                value={inputSearch.searchOrder}
                placeholder="Tìm kiếm đơn hàng..."
                onChange={handleSearchOrder}
              />
              <div className="flex items-center gap-2">
                <select className="p-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm">
                  <option>Tất cả trạng thái</option>
                  <option>Chờ xử lý</option>
                  <option>Đang giao</option>
                  <option>Hoàn thành</option>
                  <option>Đã hủy</option>
                </select>
                <Button
                  title="Tạo đơn hàng"
                  icon={<IoMdAdd className="text-lg" />}
                  onClick={() => setIsOpenModal((prev) => !prev)}
                />
              </div>
            </div>
          </div>
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">
                Đang tải...
              </p>
            </div>
          ) : dataOrders.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-text-muted-light dark:text-text-muted-dark">
                {inputSearch.searchOrder
                  ? "Không tìm thấy đơn hàng nào"
                  : "Chưa có đơn hàng nào"}
              </p>
            </div>
          ) : (
            <>
              <OrderList dataOrders={dataOrders} />
              <div className="p-6 flex flex-col sm:flex-row items-center justify-between">
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                  Hiển thị{" "}
                  <span className="font-medium">
                    {(page - 1) * limitOrders + 1}
                  </span>{" "}
                  -{" "}
                  <span className="font-medium">
                    {Math.min(page * limitOrders, totalOrders)}
                  </span>{" "}
                  trên <span className="font-medium">{totalOrders}</span> đơn
                  hàng
                </p>
                <Pagination
                  current={page}
                  total={totalOrders}
                  pageSize={limitOrders}
                  onChange={(e) => setPage(e)}
                />
              </div>
            </>
          )}
        </div>
      </div>
      <OrderCreateForm
        isOpenModal={isOpenModal}
        setIsOpenModal={setIsOpenModal}
        onSuccess={() => getDataAllOrders()}
      />
    </>
  );
}
export default OrderPage;
