import { FaRegSave } from "react-icons/fa";
import { MdOutlineSort } from "react-icons/md";
import { IoFilterSharp } from "react-icons/io5";

import Header from "../../components/common/Header";
import SearchInput from "../../components/common/SearchInput";

import SaleList from "../../components/sale/SaleList";
import SaleForm from "../../components/sale/SaleForm";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import { SaleType } from "../../types/SaleType";

import { getAllSales } from "../../api/saleApi";

import { useToast } from "../../hook/useToast";

function SalePage() {
  const { showToast } = useToast();

  const [isOpenModal, setIsOpenModal] = useState(false);

  const [page, setPage] = useState<number>(1);

  const [totalSales, setTotalSales] = useState(0);

  const limitSales = 10;

  const [dataSales, setDataSales] = useState<SaleType[]>([]);

  const [idSale, setIdSale] = useState<number | null>(null);

  const [inputSearch, setInputSearch] = useState<{ searchSale: string }>({
    searchSale: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const getDataAllSales = async (search?: string) => {
    try {
      setIsLoading(true);
      const resSales = await getAllSales(limitSales, page, search);
      setDataSales(resSales.data || []);
      setTotalSales(resSales.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataSales([]);
      setTotalSales(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllSales();
  }, [page]);

  function handleSearchSale(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;

    setInputSearch((prev) => ({
      ...prev,
      searchSale: value,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPage(1);
      getDataAllSales(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header
        title="Danh sách Sale"
        content="Quản lý, tìm kiếm và tạo các Sale cho cửa hàng của bạn."
        component={
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpenModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary text-background-dark hover:opacity-90"
            >
              <FaRegSave className="text-lg" />
              <span>Thêm mã giảm giá</span>
            </button>
          </div>
        }
      />
      <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl border border-border-light dark:border-border-dark mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <SearchInput
            value={inputSearch.searchSale}
            placeholder="Tìm kiếm mã voucher..."
            onChange={handleSearchSale}
          />
          <div className="flex items-center gap-4">
            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark">
                <IoFilterSharp className="text-base" />
                <span>Lọc theo trạng thái</span>
              </button>
            </div>
            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark">
                <MdOutlineSort className="text-base" />
                <span>Sắp xếp</span>
              </button>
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
        ) : dataSales.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-text-muted-light dark:text-text-muted-dark">
              {inputSearch.searchSale
                ? "Không tìm thấy sale nào"
                : "Chưa có sale nào"}
            </p>
          </div>
        ) : (
          <>
            <SaleList
              dataSales={dataSales}
              setIdSale={setIdSale}
              onReloadSale={getDataAllSales}
              setIsOpenModal={setIsOpenModal}
            />
            <div className="flex flex-col sm:flex-row items-center justify-between pt-4 mt-6">
              <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                Hiển thị{" "}
                <span className="font-medium">{(page - 1) * limitSales + 1}</span>{" "}
                - <span className="font-medium">{Math.min(page * limitSales, totalSales)}</span> trên{" "}
                <span className="font-medium">{totalSales}</span> sale
              </p>
              <Pagination
                current={page}
                total={totalSales}
                pageSize={limitSales}
                onChange={(e) => setPage(e)}
              />
            </div>
          </>
        )}
      </div>
      <SaleForm
        idSale={idSale}
        setIdSale={setIdSale}
        isOpenModal={isOpenModal}
        onReloadSale={getDataAllSales}
        setIsOpenModal={setIsOpenModal}
      />
    </>
  );
}

export default SalePage;
