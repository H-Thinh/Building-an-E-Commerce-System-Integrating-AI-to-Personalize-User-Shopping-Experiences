import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { FaStar } from "react-icons/fa";
import {
  MdAddShoppingCart,
  MdArrowBackIosNew,
  MdArrowForwardIos,
} from "react-icons/md";
import { TbCreditCardFilled } from "react-icons/tb";

import { formatMoneyString } from "../../utils/formatPrice";

import { addItem } from "../../redux/cart/cartSlice";
import { setOrderItem, setSubmitting } from "../../redux/order/orderSlice";

import { addProductToCart } from "../../api/cartApi";
import { getProductBySlug } from "../../api/productApi";

import ReviewList from "../../components/detail/ReviewList";

import RelatedProducts from "../../components/detail/RelatedProducts";

import type { DetailProductType } from "../../type/ProductType";
import type { RootState } from "../../redux/store/store";

function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [dataDetailProduct, setDataDetailProduct] = useState<
    Partial<DetailProductType>
  >({});

  const [selectedImage, setSelectedImage] = useState<number>(0);

  const [selectedColor, setSelectedColor] = useState<number | null>(null);

  const [selectedSize, setSelectedSize] = useState<number | null>(null);

  const [valueProduct, setValueProduct] = useState<number>(1);

  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [valueColor, setValueColor] = useState<string>("");

  const dispatch = useDispatch();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  const handleGetDataDetailProduct = async (slug: string) => {
    try {
      const resDetailPro = await getProductBySlug(slug);
      setDataDetailProduct(resDetailPro.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (!slug) return;
    handleGetDataDetailProduct(slug);
  }, [slug]);

  const image_product = useMemo<string[]>(() => {
    // Backend đã trả về ảnh đã deduplicate (1 ảnh/màu)
    return Array.isArray(dataDetailProduct.image_url)
      ? dataDetailProduct.image_url
      : [];
  }, [dataDetailProduct.image_url]);

  // Ảnh đại diện cho màu đang chọn — lấy từ variant size đầu tiên của màu đó
  const colorImage = useMemo<string | null>(() => {
    if (!selectedColor || !dataDetailProduct.variants) return null;
    const sortedVariants = [...dataDetailProduct.variants].sort(
      (a, b) => (a.size?.id ?? 0) - (b.size?.id ?? 0),
    );
    const variant = sortedVariants.find(
      (v) => v.color.id === selectedColor && v.image_url,
    );
    return variant?.image_url ?? null;
  }, [selectedColor, dataDetailProduct.variants]);

  const validSizeIdsByColor = useMemo<number[]>(() => {
    if (!selectedColor) return [];

    return (
      dataDetailProduct.variants
        ?.filter((v) => v.color.id === selectedColor)
        .map((v) => v.size.id) || []
    );
  }, [dataDetailProduct.variants, selectedColor]);

  const validColorIdsBySize = useMemo<number[]>(() => {
    if (!selectedSize) return [];

    return (
      dataDetailProduct.variants
        ?.filter((v) => v.size.id === selectedSize)
        .map((v) => v.color.id) || []
    );
  }, [dataDetailProduct.variants, selectedSize]);

  const selectedVariant = useMemo(() => {
    if (!selectedColor || !selectedSize) return null;

    return dataDetailProduct.variants?.find(
      (v) => v.color.id === selectedColor && v.size.id === selectedSize,
    );
  }, [dataDetailProduct.variants, selectedColor, selectedSize]);

  const stock = selectedVariant
    ? selectedVariant.stock
    : (dataDetailProduct.variants?.reduce((s, v) => s + v.stock, 0) ?? 0);

  const handleSelectedColor = (colorId: number) => {
    const isDeselecting = selectedColor === colorId;

    if (isDeselecting) {
      setSelectedColor(null);
      setValueColor("");
      setSelectedImage(0);
      setCurrentIndex(0);
      return;
    }

    setSelectedColor(colorId);
    setSelectedImage(0); // reset về ảnh đầu tiên của màu mới
    setCurrentIndex(0);

    const variantsByColor = dataDetailProduct.variants?.filter(
      (v) => v.color.id === colorId,
    ) || [];

    if (variantsByColor.length > 0) {
      setValueColor(variantsByColor[0].color.name_color);
    }
  };

  // Auto-select màu đầu tiên khi product load
  useEffect(() => {
    if (
      dataDetailProduct.colors &&
      dataDetailProduct.colors.length > 0 &&
      !selectedColor &&
      dataDetailProduct.variants
    ) {
      const firstColor = dataDetailProduct.colors[0];
      const variantsByColor = dataDetailProduct.variants.filter(
        (v) => v.color.id === firstColor.id,
      );
      if (variantsByColor.length > 0) {
        setSelectedColor(firstColor.id);
        setValueColor(variantsByColor[0].color.name_color);
        setSelectedImage(0);
        setCurrentIndex(0);
      }
    }
  }, [dataDetailProduct.colors, dataDetailProduct.variants]);

  // Keyboard navigation cho hình ảnh
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && selectedImage > 0) {
        setSelectedImage(prev => prev - 1);
      } else if (e.key === "ArrowRight" && selectedImage < image_product.length - 1) {
        setSelectedImage(prev => prev + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage, image_product.length]);

  const handleAddIteamForCart = async () => {
    const getDataVariant = dataDetailProduct.variants?.find(
      (v) => v.color.id === selectedColor && v.size.id === selectedSize,
    );

    if (!getDataVariant) return;

    dispatch(
      addItem({
        color: getDataVariant.color.name_color,
        image_url: getDataVariant.image_url,
        name: dataDetailProduct.name!,
        price:
          dataDetailProduct.sale && dataDetailProduct.price
            ? dataDetailProduct.sale.discount_type === "fixed"
              ? dataDetailProduct.price - dataDetailProduct.sale.discount_value
              : dataDetailProduct.price -
                dataDetailProduct.price *
                  (dataDetailProduct.sale.discount_value / 100)
            : dataDetailProduct.price!,
        productId: dataDetailProduct.id!,
        quantity: valueProduct,
        size: getDataVariant.size.Symbol,
        variantId: getDataVariant.id,
        isChecked: false,
        sale: dataDetailProduct.sale,
      }),
    );

    if (isAuthenticated) {
      await addProductToCart(getDataVariant.id, valueProduct);
    }
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate("/register", {
        state: {
          redirectTo: location.pathname,
        },
      });
      return;
    }

    const getDataVariant = dataDetailProduct.variants?.find(
      (v) => v.color.id === selectedColor && v.size.id === selectedSize,
    );

    if (!getDataVariant) {
      alert("Vui lòng chọn màu sắc và kích cỡ trước khi mua");
      return;
    }

    const itemPrice =
      dataDetailProduct.sale && dataDetailProduct.price
        ? dataDetailProduct.sale.discount_type === "fixed"
          ? dataDetailProduct.price - dataDetailProduct.sale.discount_value
          : dataDetailProduct.price -
            dataDetailProduct.price *
              (dataDetailProduct.sale.discount_value / 100)
        : dataDetailProduct.price!;

    dispatch(
      setOrderItem([
        {
          variantId: getDataVariant.id,
          productId: dataDetailProduct.id!,
          name: dataDetailProduct.name!,
          image_url: getDataVariant.image_url,
          price: itemPrice,
          quantity: valueProduct,
          size: getDataVariant.size.Symbol,
          color: getDataVariant.color.name_color,
          sale: dataDetailProduct.sale ?? null,
        },
      ]),
    );

    dispatch(setSubmitting(true));
    navigate("/payment");
  };

  return (
    <main className="layout-container flex h-full grow flex-col">
      <div className="container mx-auto px-4 py-8">
        <div className="layout-content-container flex flex-col w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="flex flex-col gap-4">
              {/* Hình ảnh chính */}
              <div className="relative group">
                <img
                  src={colorImage ?? image_product[selectedImage]}
                  alt={`${dataDetailProduct.name} - Hình ${selectedImage + 1}`}
                  className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-xl shadow-sm object-cover"
                />
                
                {/* Nút prev/next — chỉ hiển thị khi không có màu được chọn */}
                {!colorImage && selectedImage > 0 && (
                  <button
                    onClick={() => setSelectedImage(prev => prev - 1)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black/90 p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200"
                    aria-label="Hình trước"
                  >
                    <MdArrowBackIosNew size={20} className="text-gray-800 dark:text-white" />
                  </button>
                )}
                
                {!colorImage && selectedImage < image_product.length - 1 && (
                  <button
                    onClick={() => setSelectedImage(prev => prev + 1)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black/90 p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200"
                    aria-label="Hình tiếp theo"
                  >
                    <MdArrowForwardIos size={20} className="text-gray-800 dark:text-white" />
                  </button>
                )}

                {/* Indicator số thứ tự hình — ẩn khi đang xem ảnh màu */}
                {!colorImage && (
                  <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {selectedImage + 1} / {image_product.length}
                  </div>
                )}

                {/* Badge màu đang chọn */}
                {colorImage && (
                  <div className="absolute bottom-4 left-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full border border-white/50"
                      style={{
                        backgroundColor: dataDetailProduct.colors?.find(
                          (c) => c.id === selectedColor,
                        )?.hex,
                      }}
                    />
                    {valueColor}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              <div className="relative">
                {/* Nút prev cho thumbnails */}
                {currentIndex > 0 && (
                  <button
                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    className="absolute -left-5 top-1/2 -translate-y-1/2 z-10 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black/90 p-2 rounded-full shadow-lg transition-all"
                    aria-label="Xem thumbnails trước"
                  >
                    <MdArrowBackIosNew size={20} className="text-gray-800 dark:text-white" />
                  </button>
                )}

                {/* Grid thumbnails */}
                <div className="grid grid-cols-4 gap-4">
                  {image_product
                    .slice(currentIndex, currentIndex + 4)
                    .map((img, i) => {
                      const actualIndex = currentIndex + i;
                      // Highlight thumbnail nếu: không có màu chọn và đây là ảnh đang xem,
                      // HOẶC có màu chọn và đây là ảnh của màu đó
                      const isColorMatch = colorImage && img === colorImage;
                      const isSelected = colorImage
                        ? !!isColorMatch
                        : selectedImage === actualIndex;

                      return (
                        <button
                          key={actualIndex}
                          onClick={() => {
                            setSelectedImage(actualIndex);
                            // Nếu click vào thumbnail → bỏ chọn màu để xem ảnh chung
                            if (colorImage) {
                              setSelectedColor(null);
                              setValueColor("");
                            }
                          }}
                          className={`relative w-full aspect-square rounded-lg overflow-hidden transition-all duration-200 ${
                            isSelected
                              ? "ring-2 ring-primary ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-105"
                              : "opacity-70 hover:opacity-100 hover:scale-105"
                          }`}
                          aria-label={`Xem hình ${actualIndex + 1}`}
                        >
                          <img
                            src={img}
                            alt={`${dataDetailProduct.name} - Thumbnail ${actualIndex + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {isSelected && (
                            <div className="absolute inset-0 border-2 border-primary rounded-lg pointer-events-none" />
                          )}
                        </button>
                      );
                    })}
                </div>

                {/* Nút next cho thumbnails */}
                {currentIndex + 4 < image_product.length && (
                  <button
                    onClick={() => setCurrentIndex(prev => Math.min(image_product.length - 4, prev + 1))}
                    className="absolute -right-5 top-1/2 -translate-y-1/2 z-10 bg-white/90 dark:bg-black/70 hover:bg-white dark:hover:bg-black/90 p-2 rounded-full shadow-lg transition-all"
                    aria-label="Xem thumbnails tiếp theo"
                  >
                    <MdArrowForwardIos size={20} className="text-gray-800 dark:text-white" />
                  </button>
                )}
              </div>

              {/* Dots indicator (optional - cho mobile) */}
              <div className="flex justify-center gap-2 md:hidden">
                {image_product.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      selectedImage === index 
                        ? "bg-primary w-6" 
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                    aria-label={`Chuyển đến hình ${index + 1}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-gray-900 dark:text-white tracking-tight text-3xl font-extrabold leading-tight">
                  {dataDetailProduct.name}
                </h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      size={20}
                      className={`mr-1 ${
                        star <= (dataDetailProduct.ratingSummary?.average ?? 0)
                          ? "text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary transition-colors">
                  ({dataDetailProduct.ratingSummary?.total} đánh giá)
                </p>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-primary">
                  {formatMoneyString(
                    String(
                      dataDetailProduct.sale && dataDetailProduct.price
                        ? dataDetailProduct.sale.discount_type === "fixed"
                          ? dataDetailProduct.price -
                            dataDetailProduct.sale.discount_value
                          : dataDetailProduct.price -
                            dataDetailProduct.price *
                              (dataDetailProduct.sale.discount_value / 100)
                        : dataDetailProduct.price,
                    ),
                  )}
                  ₫
                </span>
                {dataDetailProduct.sale ? (
                  <span className="text-xl font-medium text-gray-400 dark:text-gray-500 line-through">
                    {formatMoneyString(String(dataDetailProduct.price))}₫
                  </span>
                ) : (
                  <></>
                )}
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700" />
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3 block">
                    Màu sắc:{" "}
                    <span className="font-bold text-primary">
                      {valueColor || "Chọn màu"}
                    </span>
                  </label>
                  <div className="flex gap-3 flex-wrap">
                    {dataDetailProduct.colors?.map((color) => {
                      const isValid =
                        !selectedSize || validColorIdsBySize.includes(color.id);
                      const isSelected = selectedColor === color.id;

                      return (
                        <button
                          key={color.id}
                          disabled={!isValid}
                          onClick={() => handleSelectedColor(color.id)}
                          className={`relative w-10 h-10 rounded-full border-2 transition-all duration-200 ${
                            !isValid
                              ? "opacity-30 cursor-not-allowed"
                              : "hover:scale-110 hover:shadow-lg"
                          } ${
                            isSelected 
                              ? "ring-2 ring-primary ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-110 shadow-lg" 
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name_color}
                          aria-label={`Chọn màu ${color.name_color}`}
                        >
                          {/* Checkmark khi được chọn */}
                          {isSelected && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <svg 
                                className="w-5 h-5 text-white drop-shadow-lg" 
                                fill="currentColor" 
                                viewBox="0 0 20 20"
                              >
                                <path 
                                  fillRule="evenodd" 
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                                  clipRule="evenodd" 
                                />
                              </svg>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {/* Hint text */}
                  {!valueColor && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      💡 Click vào màu để xem hình ảnh tương ứng
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2 block">
                    Kích cỡ
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {dataDetailProduct.sizes?.map((size) => {
                      const isValid =
                        !selectedColor || validSizeIdsByColor.includes(size.id);

                      return (
                        <button
                          key={size.id}
                          disabled={!isValid}
                          onClick={() =>
                            isValid &&
                            setSelectedSize((prev) =>
                              prev === size.id ? null : size.id,
                            )
                          }
                          className={`px-4 py-2 rounded-lg text-sm font-semibold        ${
                            isValid
                              ? "bg-primary/20 hover:bg-primary/30 cursor-pointer"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                          }        ${
                            selectedSize === size.id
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
              </div>
              <div className="text-sm font-semibold flex">
                <span>Số hàng tồn kho: </span> <p>{stock}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <div className="flex items-center rounded-lg bg-primary/20">
                  <button
                    onClick={() =>
                      setValueProduct((prev) => (prev <= 1 ? 1 : prev - 1))
                    }
                    className="px-4 h-full text-gray-800 dark:text-gray-200 hover:bg-primary/30 rounded-l-lg transition-colors"
                  >
                    -
                  </button>
                  <input
                    className="w-12 text-center bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white font-semibold"
                    readOnly
                    type="text"
                    value={valueProduct}
                  />
                  <button
                    onClick={() =>
                      setValueProduct((prev) =>
                        prev >= stock ? prev : prev + 1,
                      )
                    }
                    className="px-4 h-full text-gray-800 dark:text-gray-200 hover:bg-primary/30 rounded-r-lg transition-colors"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => handleAddIteamForCart()}
                  className="flex-1 flex w-full max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 bg-primary text-gray-900 gap-2 text-base font-bold tracking-wide min-w-0 px-6 hover:opacity-90 transition-opacity"
                >
                  <MdAddShoppingCart className="text-xl" />
                  <span>Thêm vào giỏ hàng</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 flex w-full max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 bg-primary text-gray-900 gap-2 text-base font-bold tracking-wide min-w-0 px-6 hover:opacity-90 transition-opacity"
                >
                  <TbCreditCardFilled className="text-xl" />
                  <span>Mua hàng</span>
                </button>
              </div>
            </div>
          </div>
          <div className="mt-12 lg:mt-16">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav aria-label="Tabs" className="-mb-px flex gap-6">
                <a className="shrink-0 border-b-2 border-primary px-1 pb-4 text-sm font-semibold text-primary">
                  Mô tả chi tiết
                </a>
                <a className="shrink-0 border-b-2 border-transparent px-1 pb-4 text-sm font-medium text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-700 dark:hover:text-gray-200">
                  Đánh giá ({dataDetailProduct.reviews?.length})
                </a>
              </nav>
            </div>
            <div className="py-8 text-gray-600 dark:text-gray-300 leading-relaxed space-y-4">
              {dataDetailProduct.description}
            </div>
          </div>
          <ReviewList dataDetailProduct={dataDetailProduct} />
          <RelatedProducts />
        </div>
      </div>
    </main>
  );
}

export default ProductDetailPage;
