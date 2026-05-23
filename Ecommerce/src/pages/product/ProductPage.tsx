import { IoMdAdd } from "react-icons/io";

import Header from "../../components/common/Header";
import Button from "../../components/common/Button";
import SearchInput from "../../components/common/SearchInput";

import ProductForm from "../../components/product/ProductForm";

import { ChangeEvent, useEffect, useRef, useState } from "react";

import { Pagination } from "antd";

import ProductList from "../../components/product/ProductList";
import { CategoryType } from "../../types/CategoryType";
import { getAllCategory } from "../../api/categoryApi";
import { useToast } from "../../hook/useToast";
import { getAllProducts } from "../../api/productApi";
import { ProductType } from "../../types/ProductType";

function ProductPage() {
  const { showToast } = useToast();

  const [idProduct, setIsProduct] = useState<null | number>(null);

  const [isOpenModal, setIsOpenModal] = useState(false);

  const [dataCategories, setDataCategories] = useState<CategoryType[]>([]);

  const [selectCatetory, setSelectCategory] = useState(0);

  const [page, setPage] = useState<number>(1);

  const [totalProducts, setTotalProducts] = useState(0);

  const limitProducts = 10;

  const [inputSearch, setInputSearch] = useState<{ searchProduct: string }>({
    searchProduct: "",
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [dataProducts, setDataProducts] = useState<ProductType[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const getDataProducts = async (search?: string) => {
    try {
      setIsLoading(true);
      const resProducts = await getAllProducts(limitProducts, page, search);
      setDataProducts(resProducts.data || []);
      setTotalProducts(resProducts.total || 0);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
      setDataProducts([]);
      setTotalProducts(0);
    } finally {
      setIsLoading(false);
    }
  };

  const getDataSelectForProduct = async () => {
    try {
      const resCategories = await getAllCategory();
      setDataCategories(resCategories.data);
    } catch (error: any) {
      showToast(error.response?.data?.message || "Lỗi", "error");
    }
  };

  useEffect(() => {
    getDataSelectForProduct();
  }, []);

  useEffect(() => {
    getDataProducts();
  }, [page]);

  function handleSearchProduct(e: ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;

    setInputSearch((prev) => ({
      ...prev,
      searchProduct: value,
    }));

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setPage(1);
      getDataProducts(value.trim() || undefined);
    }, 500);
  }

  return (
    <>
      <Header
        title="Quản lý sản phẩm"
        content="Xem, thêm, sửa, xóa và quản lý sản phẩm của bạn"
        component={
          <Button
            title="Thêm sản phẩm"
            icon={<IoMdAdd className="text-lg" />}
            onClick={() => setIsOpenModal((prev) => !prev)}
          />
        }
      />
      <div className="mt-8">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <SearchInput
            value={inputSearch.searchProduct}
            onChange={handleSearchProduct}
            placeholder="Tìm kiếm sản phẩm..."
          />
          <select
            onChange={(e) => {
              setSelectCategory(Number(e.target.value));
            }}
            className="rounded-lg bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-muted-light dark:text-text-muted-dark"
          >
            <option value={0}>Tất cả danh mục</option>
            {dataCategories.map((cate) => {
              return (
                <option key={cate.id} value={cate.id}>
                  {cate.name}
                </option>
              );
            })}
          </select>
          <select className="rounded-lg bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-muted-light dark:text-text-muted-dark">
            <option>Tất cả trạng thái</option>
            <option>Còn hàng</option>
            <option>Hết hàng</option>
            <option>Sắp hết hàng</option>
          </select>
        </div>
      </div>
      {isLoading ? (
        <div className="p-12 text-center bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-text-muted-light dark:text-text-muted-dark">
            Đang tải...
          </p>
        </div>
      ) : dataProducts.length === 0 ? (
        <div className="p-12 text-center bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <p className="text-text-muted-light dark:text-text-muted-dark">
            {inputSearch.searchProduct
              ? "Không tìm thấy sản phẩm nào"
              : "Chưa có sản phẩm nào"}
          </p>
        </div>
      ) : (
        <>
          <ProductList
            dataProducts={dataProducts}
            selectCatetory={selectCatetory}
            setIsProduct={setIsProduct}
            setIsOpenModal={setIsOpenModal}
            onReload={getDataProducts}
          />
          <div className="flex flex-col sm:flex-row items-center justify-between mt-6 px-6">
            <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-4 sm:mb-0">
              Hiển thị{" "}
              <span className="font-medium">{(page - 1) * limitProducts + 1}</span>{" "}
              - <span className="font-medium">{Math.min(page * limitProducts, totalProducts)}</span> trên{" "}
              <span className="font-medium">{totalProducts}</span> sản phẩm
            </p>
            <Pagination
              current={page}
              total={totalProducts}
              pageSize={limitProducts}
              onChange={(e) => setPage(e)}
            />
          </div>
        </>
      )}
      <ProductForm
        getDataProducts={getDataProducts}
        idProduct={idProduct}
        isOpenModal={isOpenModal}
        dataCategories={dataCategories}
        setIsOpenModal={setIsOpenModal}
        setIsProduct={setIsProduct}
      />
    </>
  );
}

export default ProductPage;
