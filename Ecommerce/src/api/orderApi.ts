import axios from "../utils/axiosConfig";

export const getAllOrders = async (limit?: number, page?: number, search?: string) => {
  const res = await axios.get("/orders", {
    params: {
      ...(limit ? { limit } : {}),
      ...(page ? { page } : {}),
      ...(search ? { search } : {}),
    },
  });
  return res.data;
};

export const getLatestPendingOrders = async () => {
  const res = await axios.get("/orders/latest-pending");
  return res.data;
};

export const getOrderById = async (id: number) => {
  const res = await axios.get("/orders/" + id);
  return res.data;
};

export const updateOrderStatusById = async (id: number) => {
  const res = await axios.patch("/orders/" + id);
  return res.data;
};

export const getTotalOrders = async (params?: {
  day?: number;
  month?: number;
  year?: number;
}) => {
  const res = await axios.get("/orders/count", {
    params,
  });
  return res.data;
};

export const getTotalSoldProducts = async (params?: {
  day?: number;
  month?: number;
  year?: number;
}) => {
  const res = await axios.get("/orders/sold-products", {
    params,
  });
  return res.data;
};

export const confirmCodPaymentAndDelivery = async (orderId: number) => {
  const res = await axios.patch(`/orders/${orderId}/confirm-cod-payment`);
  return res.data;
};

export const createOrderByAdmin = async (data: {
  receiver_name: string;
  receiver_email: string;
  receiver_phone: string;
  receiver_address: string;
  receiver_note?: string;
  paymentMethod: number;
  totalPrice: number;
  shippingFee: number;
  voucherId?: number;
  item: { variantId: number; price: number; quantity: number }[];
}) => {
  const res = await axios.post("/orders/", data);
  return res.data;
};
