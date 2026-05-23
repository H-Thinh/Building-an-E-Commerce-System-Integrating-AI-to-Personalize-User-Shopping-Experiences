import { IoIosArrowDown } from "react-icons/io";
import { MdAddShoppingCart } from "react-icons/md";

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { formatMoneyString } from "../../utils/formatPrice";

import { addItem } from "../../redux/cart/cartSlice";

import { addProductToCart } from "../../api/cartApi";

import type { ProductType, SortType } from "../../type/ProductType";
import { Pagination } from "antd";
import type { RootState } from "../../redux/store/store";

interface CollectionsListProps {
  totalProduct: number;
  page: number;
  dataProducts: ProductType[];
  limitProduct: number;
  sort: SortType;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  setSort: React.Dispatch<React.SetStateAction<SortType>>;
}

function CollectionsList({
  page,
  sort,
  totalProduct,
  dataProducts,
  limitProduct,
  setPage,
  setSort,
}: CollectionsListProps) {
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  const [selectedSize, setSelectedSize] = useState<
    Record<number, number | null>
  >({});

  const [selectedColor, setSelectedColor] = useState<
    Record<number, number | null>
  >({});

  const handleAddToCart = async (product: ProductType) => {
    console.log(product.variants);

    const currentColor = selectedColor[product.id];
    const currentSize = selectedSize[product.id];

    const variant = product.variants.find(
      (v) => v.color.id === currentColor && v.size.id === currentSize,
    );

    if (!variant) {
      return;
    }

    dispatch(
      addItem({
        color: variant.color.name_color,
        image_url: variant.image_url,
        name: product.name,
        price:
          product.sale && product.price
            ? product.sale.discount_type === "fixed"
              ? product.price - product.sale.discount_value
              : product.price -
                product.price * (product.sale.discount_value / 100)
            : product.price,
        productId: product.id,
        quantity: 1,
        size: variant.size.Symbol,
        variantId: variant.id,
        isChecked: false,
        sale: product.sale,
      }),
    );

    if (isAuthenticated) {
      await addProductToCart(variant.id, 1);
    }
  };

  const isNewProduct = (createdAt: string | Date, days = 7) => {
    const created = new Date(createdAt);
    if (isNaN(created.getTime())) return false;

    return Date.now() - created.getTime() <= days * 24 * 60 * 60 * 1000;
  };

  const sortOptions = [
    { label: "Mới nhất", value: "newest" },
    { label: "Giá tăng dần", value: "price_asc" },
    { label: "Giá giảm dần", value: "price_desc" },
    { label: "Bán chạy nhất", value: "best_seller" },
  ];

  return (
    <div className="flex-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Tất cả sản phẩm
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Hiển thị {limitProduct} trên {totalProduct} sản phẩm
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
            Sắp xếp:
          </span>
          <div className="relative group">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as SortType);
              }}
              className="appearance-none bg-white border border-slate-100 py-2.5 pl-4 pr-10 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary cursor-pointer w-48 transition-all"
            >
              {sortOptions.map((option) => {
                return <option value={option.value}>{option.label}</option>;
              })}
            </select>
            <IoIosArrowDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none text-lg" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-10">
        {dataProducts.map((product) => {
          const currentColor = selectedColor[product.id] ?? null;
          const currentSize = selectedSize[product.id] ?? null;

          const variantMap = product.variantMap;

          const imageSrc = currentColor
            ? variantMap?.colorImageMap?.[currentColor] || product.image_url
            : product.image_url;

          const validSizes = currentColor
            ? variantMap?.colorToSizes?.[currentColor] || []
            : [];

          const validColors = currentSize
            ? variantMap?.sizeToColors?.[currentSize] || []
            : [];
          return (
            <div
              key={product.id}
              className="product-card group bg-white dark:bg-slate-800/50 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500"
            >
              <div className="relative overflow-hidden aspect-[3/4]">
                {isNewProduct(product.createdAt) ? (
                  <span className="tag-new">NEW</span>
                ) : (
                  <></>
                )}
                {product.sale ? (
                  <span className="tag-sale">
                    -
                    {product.sale.discount_type === "fixed"
                      ? formatMoneyString(String(product.sale.discount_value)) +
                        "đ"
                      : product.sale.discount_value + "%"}
                  </span>
                ) : (
                  <></>
                )}
                <img
                  onClick={() => navigate("/detail/" + product.slug)}
                  className="cursor-pointer w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  data-alt={product.name}
                  src={imageSrc}
                />
              </div>
              <div className="p-6">
                <div className="flex flex-col gap-4 mb-4">
                  <div className="flex gap-2">
                    {product.colors?.map((color) => {
                      const isValid =
                        !currentSize || validColors.includes(color.id);

                      return (
                        <button
                          key={color.id}
                          disabled={!isValid}
                          onClick={() =>
                            setSelectedColor((prev) => ({
                              ...prev,
                              [product.id]:
                                prev[product.id] === color.id ? null : color.id,
                            }))
                          }
                          className={`w-8 h-8 rounded-full border        ${
                            !isValid
                              ? "opacity-30 cursor-not-allowed"
                              : "hover:ring-2 hover:ring-primary"
                          }        ${selectedColor[product.id] === color.id ? "ring-2 ring-primary" : ""}`}
                          style={{ backgroundColor: color.hex }}
                        />
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    {product.sizes?.map((size) => {
                      const isValid =
                        !currentColor || validSizes.includes(size.id);

                      return (
                        <button
                          key={size.id}
                          disabled={!isValid}
                          onClick={() =>
                            isValid &&
                            setSelectedSize((prev) => ({
                              ...prev,
                              [product.id]:
                                prev[product.id] === size.id ? null : size.id,
                            }))
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-semibold  ${
                            isValid
                              ? "bg-primary/20 hover:bg-primary/30 cursor-pointer"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                          }        ${
                            selectedSize[product.id] === size.id
                              ? "ring-2 ring-primary bg-primary text-gray-900"
                              : ""
                          }`}
                        >
                          {size.Symbol}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {product.category.name}
                </h3>
                <h2 className="text-base font-bold mb-3 truncate">
                  {product.name}
                </h2>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    {product.sale ? (
                      <span className="text-xs text-slate-400 line-through">
                        {formatMoneyString(String(product.price))}đ
                      </span>
                    ) : (
                      <></>
                    )}
                    <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {formatMoneyString(
                        String(
                          product.sale
                            ? product.sale.discount_type === "fixed"
                              ? product.price - product.sale.discount_value
                              : product.price -
                                product.price *
                                  (product.sale.discount_value / 100)
                            : product.price,
                        ),
                      )}
                      đ
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="flex items-center justify-center w-10 h-10 bg-primary text-background-dark rounded-full hover:shadow-lg hover:shadow-primary/40 transition-all"
                  >
                    <MdAddShoppingCart className="text-lg" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-20 flex flex-col items-center gap-8">
        <Pagination
          current={page}
          total={totalProduct}
          pageSize={limitProduct}
          onChange={(e) => setPage(e)}
        />
      </div>
    </div>
  );
}

export default CollectionsList;
