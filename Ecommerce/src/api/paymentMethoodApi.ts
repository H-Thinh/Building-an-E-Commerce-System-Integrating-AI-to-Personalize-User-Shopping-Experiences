import {
  CreatePaymentMethood,
  UpdatePaymentMethood,
} from "../types/PaymentMethoodType";
import axios from "../utils/axiosConfig";

export const createPaymentMethood = async (data: CreatePaymentMethood) => {
  const res = await axios.post("/payment-methods/", data);
  return res.data;
};

export const getAllPaymentMethoods = async () => {
  const res = await axios.get("/payment-methods/");
  return res.data;
};

export const toggleActivePaymentMethood = async (id: number) => {
  const res = await axios.patch(`/payment-methods/${id}/toggle`);
  return res.data;
};

export const getPaymentMethodById = async (id: number) => {
  const res = await axios.get(`/payment-methods/${id}`);
  return res.data;
};

export const deletePaymentMethodById = async (id: number) => {
  const res = await axios.delete(`/payment-methods/${id}`);
  return res.data;
};

export const updatePaymentMethodById = async (
  id: number,
  data: UpdatePaymentMethood,
) => {
  const res = await axios.put(`/payment-methods/${id}`, data);
  return res.data;
};
