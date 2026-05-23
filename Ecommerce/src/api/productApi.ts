import axios from "../utils/axiosConfig";

export const createProduct = async (formData: FormData) => {
  const res = await axios.post("/products/", formData);
  return res.data;
};

export const getAllProducts = async (limit?: number, page?: number, search?: string) => {
  const res = await axios.get("/products/", {
    params: {
      ...(limit ? { limit } : {}),
      ...(page ? { page } : {}),
      ...(search ? { search } : {}),
    },
  });
  return res.data;
};

export const getProductById = async (id: number) => {
  const res = await axios.get("/products/" + id);
  return res.data;
};

export const updateProductById = async (id: number, formData: FormData) => {
  const res = await axios.put("/products/" + id, formData);
  return res.data;
};

//variant
export const createProductVariant = async (id: number, formData: FormData) => {
  const res = await axios.post(`/products/${id}/variants`, formData);
  return res.data;
};

export const getAllProductVariants = async (id: number) => {
  const res = await axios.get(`/products/${id}/variants`);
  return res.data;
};

export const updateProductVariantById = async (productId: number, variantId: number, formData: FormData) => {
  const res = await axios.put(`/products/${productId}/variants/${variantId}`, formData);
  return res.data;
};

export const deleteProductVariantById = async (productId: number, variantId: number) => {
  const res = await axios.delete(`/products/${productId}/variants/${variantId}`);
  return res.data;
};

export const deleteProductById = async (id: number) => {
  const res = await axios.delete(`/products/${id}`);
  return res.data;
};

export const searchProductWithVariants = async (keyword: string) => {
  const res = await axios.get("/products/search", {
    params: { keyword },
  });
  return res.data;
};
