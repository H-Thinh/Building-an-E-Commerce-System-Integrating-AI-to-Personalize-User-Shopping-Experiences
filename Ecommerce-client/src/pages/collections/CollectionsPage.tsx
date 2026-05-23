import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import CollectionsList from "../../components/collections/CollectionsList";

import { getAllSizes } from "../../api/sizeApi";
import { getAllColors } from "../../api/colorApi";
import { getProductBySlugCategory } from "../../api/categoryApi";
import { FeaturedProducts, getSaleProducts } from "../../api/productApi";

import { formatMoneyString } from "../../utils/formatPrice";

import type { SizeType } from "../../type/SizeType";
import type { ColorType } from "../../type/ColorType";
import type { ProductType, SortType } from "../../type/ProductType";

import Slider from "rc-slider";
import "rc-slider/assets/index.css";

function CollectionsPage() {
  const { collectionKey } = useParams();

  const [inputCollections, setInputCollections] = useState<{
    color: number;
    size: number;
  }>({
    color: 0,
    size: 0,
  });

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000000);

  const [sort, setSort] = useState<SortType>("newest");

  const [page, setPage] = useState<number>(1);

  const [totalProduct, setTotalProduct] = useState(0);

  const limitProduct = 10;

  const [dataColors, setDataColors] = useState<ColorType[]>([]);

  const [dataSizes, setDataSizes] = useState<SizeType[]>([]);

  const [dataProducts, setDataProducts] = useState<ProductType[]>([]);

  const getDataColorsAndSizes = async () => {
    try {
      const [resColors, resSizes] = await Promise.all([
        getAllColors(),
        getAllSizes(),
      ]);
      setDataColors(resColors.data);
      setDataSizes(resSizes.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleGetDataFeaturedProducts = async () => {
    try {
      const resPro = await FeaturedProducts(
        page,
        limitProduct,
        minPrice,
        maxPrice,
        inputCollections.color,
        inputCollections.size,
        sort,
      );
      setTotalProduct(resPro.total);
      setDataProducts(resPro.data);
    } catch (error) {
      console.log(error);
    }
  };

  const getDataProductBySlugCategory = async (slug: string) => {
    try {
      const resProducts = await getProductBySlugCategory(
        slug,
        page,
        limitProduct,
        minPrice,
        maxPrice,
        inputCollections.color,
        inputCollections.size,
        sort,
      );
      setDataProducts(resProducts.data);
      setTotalProduct(resProducts.total);
    } catch (error) {
      console.log(error);
    }
  };

  const getDataSaleProducts = async () => {
    try {
      const resProducts = await getSaleProducts(
        page,
        limitProduct,
        minPrice,
        maxPrice,
        inputCollections.color,
        inputCollections.size,
        sort,
      );
      setDataProducts(resProducts.data);
      setTotalProduct(resProducts.total);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!collectionKey) {
      handleGetDataFeaturedProducts();
      return;
    }

    if (collectionKey === "sale") {
      getDataSaleProducts();
      return;
    }

    getDataProductBySlugCategory(collectionKey);
  }, [collectionKey, sort]);

  useEffect(() => {
    getDataColorsAndSizes();
  }, []);

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-32 space-y-10">
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6">
                Khoảng giá (VNĐ)
              </h3>
              <div className="relative w-full">
                <Slider
                  range
                  min={0}
                  max={2000000}
                  step={10000}
                  allowCross={false}
                  value={[minPrice, maxPrice]}
                  onChange={(value) => {
                    if (Array.isArray(value)) {
                      const [min, max] = value;

                      if (min > max) return;

                      setMinPrice(min);
                      setMaxPrice(max);
                    }
                  }}
                />
                <div className="flex items-center justify-between mt-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight px-2 py-1 bg-slate-50 border border-slate-100 rounded">
                    {formatMoneyString(String(minPrice))}đ
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight px-2 py-1 bg-slate-50 border border-slate-100 rounded">
                    {formatMoneyString(String(maxPrice))}đ
                  </span>
                </div>
              </div>
            </section>
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6">
                Màu sắc
              </h3>
              <div className="flex flex-wrap gap-3">
                {dataColors.map((color) => {
                  return (
                    <button
                      onClick={() => {
                        setInputCollections((prev) => ({
                          ...prev,
                          color: prev.color === color.id ? 0 : color.id,
                        }));
                      }}
                      style={{ backgroundColor: color.hex }}
                      className={`w-7 h-7 rounded-full border ${inputCollections.color === color.id ? "bg-white ring-2 ring-primary ring-offset-2" : ""}`}
                    />
                  );
                })}
              </div>
            </section>
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-6">
                Kích cỡ
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {dataSizes.map((size) => {
                  return (
                    <button
                      onClick={() => {
                        setInputCollections((prev) => ({
                          ...prev,
                          size: prev.size === size.id ? 0 : size.id,
                        }));
                      }}
                      key={size.id}
                      className={`py-2 text-[11px] font-bold border ${inputCollections.size === size.id ? "border-primary text-primary rounded bg-primary/5" : "border-slate-100 bg-white text-slate-600 rounded hover:border-primary hover:text-primary transition-all"} `}
                    >
                      {size.symbol}
                    </button>
                  );
                })}
              </div>
            </section>
            <button
              onClick={() => {
                if (!collectionKey) {
                  handleGetDataFeaturedProducts();
                  return;
                }

                if (collectionKey === "sale") {
                  getDataSaleProducts();
                  return;
                }

                getDataProductBySlugCategory(collectionKey);
              }}
              className="w-full py-4 bg-primary text-white text-[11px] font-bold rounded-lg shadow-sm hover:opacity-90 transition-opacity uppercase tracking-widest"
            >
              Áp dụng lọc
            </button>
          </div>
        </aside>
        <CollectionsList
          sort={sort}
          page={page}
          totalProduct={totalProduct}
          dataProducts={dataProducts}
          limitProduct={limitProduct}
          setPage={setPage}
          setSort={setSort}
        />
      </div>
    </main>
  );
}

export default CollectionsPage;
