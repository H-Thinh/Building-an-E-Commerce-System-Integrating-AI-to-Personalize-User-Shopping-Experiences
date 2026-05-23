import type { SortType } from "../type/ProductType";
import axios from "../utils/axiosConfig";

export type ProductSort = "best_seller" | "newest" | "price_desc" | "price_asc";

export const FeaturedProducts = async (
  page: number = 1,
  limit: number = 5,
  minPrice: number,
  maxPrice: number,
  color: number,
  size: number,
  sort: SortType,
) => {
  const res = await axios.get("/products/featured", {
    params: {
      sort,
      page,
      limit,
      minPrice,
      maxPrice,
      ...(color ? { color } : {}),
      ...(size ? { size } : {}),
    },
  });
  return res.data;
};

export const getAllProducts = async () => {
  const res = await axios.get("/products/");
  return res.data;
};

export const getProductBySlug = async (slug: string) => {
  const res = await axios.get("/products/slug/" + slug);
  return res.data;
};

export const getSaleProducts = async (
  page: number = 1,
  limit: number = 10,
  minPrice: number,
  maxPrice: number,
  color: number,
  size: number,
  sort: SortType,
) => {
  const res = await axios.get("/products/sale", {
    params: {
      sort,
      page,
      limit,
      minPrice,
      maxPrice,
      ...(color ? { color } : {}),
      ...(size ? { size } : {}),
    },
  });
  return res.data;
};

export const searchProduct = async (keyword: string) => {
  const res = await axios.get("/products/search?keyword=" + keyword);
  return res.data;
};

export const createProductView = async (productId: number) => {
  const res = await axios.post(`/products/${productId}/view`);
  return res.data;
};
