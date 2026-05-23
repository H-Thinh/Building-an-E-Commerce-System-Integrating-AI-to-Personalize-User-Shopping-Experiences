import { MdAdd, MdOutlineSort } from "react-icons/md";
import { IoFilterSharp } from "react-icons/io5";

import Header from "../../components/common/Header";
import Button from "../../components/common/Button";
import SearchInput from "../../components/common/SearchInput";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import VoucherForm from "../../components/voucher/VoucherForm";
import VoucherList from "../../components/voucher/VoucherList";

import { VoucherType } from "../../types/VoucherType";

import { getAllVouchers } from "../../api/voucherApi";

import { useToast } from "../../hook/useToast";

function VoucherPage() {
  const { showToast } = useToast();

  const [isOpenModal, setIsOpenModal] = useState(false);

  const [page, setPage] = useState<number>(1);

  const [totalVouchers, setTotalVouchers] = useState(0);

  const limitVouchers = 10;

  const [dataVouchers, setDataVouchers] = useState<VoucherType[]>([]);

  const [idVoucher, setIdVoucher] = useState<number | null>(null);

  const [inputSearch, setInputSearch] = useState<{ searchVoucher: string }>({
    searchVoucher: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const getDataAllVouchers = async (search?: string) => {
    try {
      setIsLoading(true);
      const resVouchers = await getAllVouchers(limitVouchers, page, search);
      setDataVouchers(resVouchers.data || []);
      setTotalVouchers(resVouchers.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataVouchers([]);
      setTotalVouchers(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllVouchers();
  }, [page]);

  function handleSearchVoucher(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;

    setInputSearch((prev) => ({
      ...prev,
      searchVoucher: value,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPage(1);
      getDataAllVouchers(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header
        title="Danh sách Voucher"
        content="Quản lý, tìm kiếm và tạo các Voucher cho cửa hàng của bạn"
        component={
          <Button
            title="Tạo voucher mới"
            icon={<MdAdd className="text-lg" />}
            onClick={() => setIsOpenModal(true)}
          />
        }
      />
      <div className="bg-card-light dark:bg-card-dark p-6 rounded-xl border border-border-light dark:border-border-dark mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <SearchInput
            value={inputSearch.searchVoucher}
            placeholder="Tìm kiếm mã voucher..."
            onChange={handleSearchVoucher}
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
        ) : dataVouchers.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-text-muted-light dark:text-text-muted-dark">
              {inputSearch.searchVoucher
                ? "Không tìm thấy voucher nào"
                : "Chưa có voucher nào"}
            </p>
          </div>
        ) : (
          <>
            <VoucherList
              dataVouchers={dataVouchers}
              setIdVoucher={setIdVoucher}
              onReloadVoucher={getDataAllVouchers}
              setIsOpenModal={setIsOpenModal}
            />
            <div className="flex flex-col sm:flex-row items-center justify-between pt-4 mt-6">
              <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                Hiển thị{" "}
                <span className="font-medium">{(page - 1) * limitVouchers + 1}</span>{" "}
                - <span className="font-medium">{Math.min(page * limitVouchers, totalVouchers)}</span> trên{" "}
                <span className="font-medium">{totalVouchers}</span> voucher
              </p>
              <Pagination
                current={page}
                total={totalVouchers}
                pageSize={limitVouchers}
                onChange={(e) => setPage(e)}
              />
            </div>
          </>
        )}
      </div>
      <VoucherForm
        idVoucher={idVoucher}
        isOpenModal={isOpenModal}
        setIdVoucher={setIdVoucher}
        setIsOpenModal={setIsOpenModal}
        onReloadVoucher={getDataAllVouchers}
      />
    </>
  );
}

export default VoucherPage;
