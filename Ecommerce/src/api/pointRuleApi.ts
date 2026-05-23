import { CreatePointRule, UpdatePointRule } from "../types/PointRuleType";
import axios from "../utils/axiosConfig";

export const createPointRule = async (data: CreatePointRule) => {
  const res = await axios.post("/point-rules/", data);
  return res.data;
};

export const getAllPointRules = async () => {
  const res = await axios.get("/point-rules/");
  return res.data;
};

export const getPointRuleById = async (id: number) => {
  const res = await axios.get("/point-rules/" + id);
  return res.data;
};

export const deletePointRuleById = async (id: number) => {
  const res = await axios.delete("/point-rules/" + id);
  return res.data;
};

export const updatePointRuleById = async (
  id: number,
  data: UpdatePointRule,
) => {
  const res = await axios.put("/point-rules/" + id, data);
  return res.data;
};

export const toggleActivePointRule = async (id: number) => {
  const res = await axios.patch(`/point-rules/${id}/toggle`);
  return res.data;
};
