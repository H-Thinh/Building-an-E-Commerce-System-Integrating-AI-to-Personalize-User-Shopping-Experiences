import axios from "../utils/axiosConfig";

export const createReview = async (data: FormData) => {
  const res = await axios.post("/reviews/", data);
  return res.data;
};

export const getOrderItemForReview = async (orderItemId: number) => {
  const res = await axios.get(`/reviews/order-item/${orderItemId}`);
  return res.data;
};
