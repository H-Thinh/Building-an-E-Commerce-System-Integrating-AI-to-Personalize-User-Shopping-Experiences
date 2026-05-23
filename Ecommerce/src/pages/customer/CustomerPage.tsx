import { IoMdAdd } from "react-icons/io";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";

import Header from "../../components/common/Header";
import Button from "../../components/common/Button";
import SearchInput from "../../components/common/SearchInput";

import { useEffect, useState } from "react";

import { Pagination } from "antd";

import CustomerForm from "../../components/customer/CustomerForm";
import CustomerList from "../../components/customer/CustomerList";

import { UserType } from "../../types/UserType";

import { useToast } from "../../hook/useToast";

import { getAllUsers } from "../../api/userApi";

function CustomerPage() {
  const [isOpenModal, setIsOpenModal] = useState(false);

  const [page, setPage] = useState<number>(1);

  const [totalCustomers, setTotalCustomers] = useState(0);

  const limitCustomers = 10;

  const [inputSearch, setInputSearch] = useState<{ searchCustomer: string }>({
    searchCustomer: "",
  });

  const { showToast } = useToast();

  const [dataUser, setDataUser] = useState<UserType[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const getDataAllUser = async (search?: string) => {
    try {
      setIsLoading(true);
      const resUser = await getAllUsers(limitCustomers, page, search);

      setDataUser(resUser.data || []);
      setTotalCustomers(resUser.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataUser([]);
      setTotalCustomers(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getDataAllUser();
  }, [page]);

  const handleSearchCustomer = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputSearch((prev) => ({
      ...prev,
      searchCustomer: value,
    }));

    const timeoutId = setTimeout(() => {
      setPage(1);
      getDataAllUser(value.trim() || undefined);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  return (
    <>
      <Header
        title="Danh sách khách hàng"
        content="Quản lý thông tin khách hàng của bạn"
      />
      <div className="mt-8">
        <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <SearchInput
              value={inputSearch.searchCustomer}
              onChange={handleSearchCustomer}
              placeholder="Tìm kiếm khách hàng...."
            />
            <Button
              title="Thêm Khách hàng"
              icon={<IoMdAdd className="text-lg" />}
              onClick={() => setIsOpenModal((prev) => !prev)}
            />
          </div>
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
              <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">
                Đang tải...
              </p>
            </div>
          ) : dataUser.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-text-muted-light dark:text-text-muted-dark">
                {inputSearch.searchCustomer
                  ? "Không tìm thấy khách hàng nào"
                  : "Chưa có khách hàng nào"}
              </p>
            </div>
          ) : (
            <>
              <CustomerList
                dataUser={dataUser}
                onReloadCustomer={getDataAllUser}
              />
              <div className="flex flex-col sm:flex-row items-center justify-between mt-6">
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                  Hiển thị{" "}
                  <span className="font-medium">
                    {(page - 1) * limitCustomers + 1}
                  </span>{" "}
                  -{" "}
                  <span className="font-medium">
                    {Math.min(page * limitCustomers, totalCustomers)}
                  </span>{" "}
                  trên <span className="font-medium">{totalCustomers}</span>{" "}
                  khách hàng
                </p>
                <Pagination
                  current={page}
                  total={totalCustomers}
                  pageSize={limitCustomers}
                  onChange={(e) => setPage(e)}
                />
              </div>
            </>
          )}
        </div>
      </div>
      <CustomerForm
        onReloadCustomer={getDataAllUser}
        isOpenModal={isOpenModal}
        setIsOpenModal={setIsOpenModal}
      />
    </>
  );
}

export default CustomerPage;
