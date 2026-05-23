import type { SortType } from "../type/ProductType";
import axios from "../utils/axiosConfig";

export const getAllCategory = async () => {
  const res = await axios.get("/categories");
  return res.data;
};

export const getCategoryById = async (id: number) => {
  const res = await axios.get("/categories/" + id);
  return res.data;
};

export const getProductBySlugCategory = async (
  slug: string,
  page: number = 1,
  limit: number = 10,
  minPrice: number,
  maxPrice: number,
  color: number,
  size: number,
  sort: SortType,
) => {
  const res = await axios.get("/categories/" + slug + "/products", {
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
