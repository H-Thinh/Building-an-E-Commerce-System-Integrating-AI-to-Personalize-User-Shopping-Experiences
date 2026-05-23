import { IconType } from "react-icons";
import { FaPeopleGroup, FaUserGroup, FaUserShield } from "react-icons/fa6";
import {
  MdInventory,
  MdOutlineShoppingCart,
  MdVpnKey,
  MdOutlineCategory,
  MdLocalOffer,
  MdConfirmationNumber,
  MdOutlineStarRate,
  MdOutlineAssignmentReturn,
  MdOutlineAccountBalanceWallet,
  MdPayment,
  MdOutlineBarChart,
  MdOutlineColorLens,
  MdOutlineStraighten,
  MdOutlineStars,
  MdOutlineFactCheck,
  MdOutlineInventory2,
} from "react-icons/md";

export type PermissionGroupKey =
  | "product"
  | "order"
  | "role"
  | "permission"
  | "employee"
  | "category"
  | "sale"
  | "voucher"
  | "review"
  | "return"
  | "refund"
  | "payment"
  | "report"
  | "color"
  | "size"
  | "point"
  | "order_status"
  | "product_status";

export const iconForPermissionGroup: Record<PermissionGroupKey, IconType> = {
  product:        MdInventory,
  order:          MdOutlineShoppingCart,
  role:           FaUserShield,
  permission:     MdVpnKey,
  employee:       FaPeopleGroup,
  category:       MdOutlineCategory,
  sale:           MdLocalOffer,
  voucher:        MdConfirmationNumber,
  review:         MdOutlineStarRate,
  return:         MdOutlineAssignmentReturn,
  refund:         MdOutlineAccountBalanceWallet,
  payment:        MdPayment,
  report:         MdOutlineBarChart,
  color:          MdOutlineColorLens,
  size:           MdOutlineStraighten,
  point:          MdOutlineStars,
  order_status:   MdOutlineFactCheck,
  product_status: MdOutlineInventory2,
};

// Fallback icon cho các group chưa có trong map
export const getPermissionGroupIcon = (name: string): IconType => {
  return iconForPermissionGroup[name as PermissionGroupKey] ?? MdVpnKey;
};
