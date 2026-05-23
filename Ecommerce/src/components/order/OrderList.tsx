import { useEffect, useState } from "react";

import { MdOutlineVisibility } from "react-icons/md";

import { OrderType, PaymentStatus } from "../../types/OrderType";

import { getAllOrders } from "../../api/orderApi";
import { useNavigate } from "react-router-dom";

interface OrderListProps {
  dataOrders: OrderType[];
}

function OrderList({ dataOrders }: OrderListProps) {
  const navigate = useNavigate();

  const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string }> = {
    pending: {
      label: "Chờ thanh toán",
      color: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
    },
    processing: {
      label: "Đang xử lý",
      color: "bg-blue-500/10 text-blue-600 border-blue-200",
    },
    success: {
      label: "Thành công",
      color: "bg-green-500/10 text-green-600 border-green-200",
    },
    failed: {
      label: "Thất bại",
      color: "bg-red-500/10 text-red-600 border-red-200",
    },
    partially_refunded: {
      label: "Hoàn tiền 1 phần",
      color: "bg-orange-500/10 text-orange-600 border-orange-200",
    },
    refunded: {
      label: "Đã hoàn tiền",
      color: "bg-purple-500/10 text-purple-600 border-purple-200",
    },
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text-muted-light dark:text-text-muted-dark">
            <th className="py-3 px-4 font-medium">Mã ĐH</th>
            <th className="py-3 px-4 font-medium">Khách hàng</th>
            <th className="py-3 px-4 font-medium">Ngày đặt</th>
            <th className="py-3 px-4 font-medium">Tổng tiền</th>
            <th className="py-3 px-4 font-medium">Trạng thái</th>
            <th className="py-3 px-4 font-medium">Thanh toán</th>
            <th className="py-3 px-4 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {dataOrders.map((order) => {
            const formatMoneyString = (value: string) =>
              Number(value).toLocaleString("vi-VN");

            const timeCreate = new Date(order.createdAt).toLocaleDateString(
              "vi-VN",
            );
            return (
              <tr key={order.id} className="border-b border-border-light dark:border-border-dark">
                <td className="py-3 px-4 font-medium">{order.id}</td>
                <td className="py-3 px-4">{order.name}</td>
                <td className="py-3 px-4">{timeCreate}</td>
                <td className="py-3 px-4">
                  {formatMoneyString(String(order.totalPrice))}đ
                </td>
                <td className="py-3 px-4">
                  <span
                    className="px-2 py-1 text-xs font-medium rounded-full"
                    style={{ backgroundColor: order.status.hex }}
                  >
                    {order.status.name}
                  </span>
                </td>
                <td className="py-3 px-4">
                  {order.payment ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {order.payment.method.code}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded border ${
                        paymentStatusConfig[order.payment.status].color
                      }`}>
                        {paymentStatusConfig[order.payment.status].label}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">N/A</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => {
                      navigate("/orders/" + order.id);
                    }}
                    className="p-1.5 rounded-full hover:bg-primary/20"
                  >
                    <MdOutlineVisibility className="text-lg" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export default OrderList;
