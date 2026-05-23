import { MdAddCircleOutline } from "react-icons/md";

import Header from "../../components/common/Header";
import Button from "../../components/common/Button";
import SearchInput from "../../components/common/SearchInput";

import CategoryForm from "../../components/category/CategoryForm";
import CategoryList from "../../components/category/CategoryList";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import { useToast } from "../../hook/useToast";

import { CategoryType } from "../../types/CategoryType";

import { getAllCategory } from "../../api/categoryApi";

function CategoryPage() {
  const [isOpenModal, setIsOpenModal] = useState(false);

  const [idCategory, setIdCategory] = useState<number | null>(null);

  const [page, setPage] = useState<number>(1);

  const [totalCategories, setTotalCategories] = useState(0);

  const limitCategories = 10;

  const { showToast } = useToast();

  const [dataCategory, setDataCategory] = useState<CategoryType[]>([]);

  const [inputSearch, setInputSearch] = useState<{ searchCategory: string }>({
    searchCategory: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const getdataCategory = async (search?: string) => {
    try {
      setIsLoading(true);
      const resCategory = await getAllCategory(limitCategories, page, search);
      setDataCategory(resCategory.data || []);
      setTotalCategories(resCategory.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataCategory([]);
      setTotalCategories(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getdataCategory();
  }, [page]);

  function handleSearchCategory(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;

    setInputSearch((prev) => ({
      ...prev,
      searchCategory: value,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPage(1);
      getdataCategory(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header
        title="Thể loại sản phẩm"
        content="Quản lý các thể loại quần áo trong hệ thống của bạn."
        component={
          <Button
            title="Thêm thể loại"
            icon={<MdAddCircleOutline className="text-xl" />}
            onClick={() => setIsOpenModal(true)}
          />
        }
      />
      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark mt-6">
        <div className="p-4 border-b border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center gap-4">
          <SearchInput
            value={inputSearch.searchCategory}
            onChange={handleSearchCategory}
            placeholder="Tìm kiếm thể loại sản phẩm...."
          />
        </div>
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">
              Đang tải...
            </p>
          </div>
        ) : dataCategory.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-text-muted-light dark:text-text-muted-dark">
              {inputSearch.searchCategory
                ? "Không tìm thấy thể loại nào"
                : "Chưa có thể loại nào"}
            </p>
          </div>
        ) : (
          <>
            <CategoryList
              dataCategory={dataCategory}
              setIsOpenModal={setIsOpenModal}
              setIdCategory={setIdCategory}
              searchCategory={inputSearch.searchCategory}
            />
            <div className="p-4 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-between">
              <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
                Hiển thị{" "}
                <span className="font-medium">{(page - 1) * limitCategories + 1}</span>{" "}
                - <span className="font-medium">{Math.min(page * limitCategories, totalCategories)}</span> trên{" "}
                <span className="font-medium">{totalCategories}</span> thể loại
              </p>
              <Pagination
                current={page}
                total={totalCategories}
                pageSize={limitCategories}
                onChange={(e) => setPage(e)}
              />
            </div>
          </>
        )}
      </div>
      <CategoryForm
        getdataCategory={getdataCategory}
        isOpenModal={isOpenModal}
        setIsOpenModal={setIsOpenModal}
        idCategory={idCategory}
        setIdCategory={setIdCategory}
      />
    </>
  );
}

export default CategoryPage;
