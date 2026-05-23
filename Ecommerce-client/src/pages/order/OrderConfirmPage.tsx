import { useDispatch, useSelector } from "react-redux";

import { formatMoneyString } from "../../utils/formatPrice";

import { MdLocalShipping } from "react-icons/md";

import {
  selectFinalTotal,
  selectOriginalTotal,
  selectPointDiscount,
  selectTotalDiscount,
} from "../../redux/order/orderSelector";

import { removeItem } from "../../redux/cart/cartSlice";

import { createOrder } from "../../api/orderApi";
import { removeProductToCart } from "../../api/cartApi";
import { createPayment, createVNPayUrl } from "../../api/paymentApi";
import { resendVerifyEmail } from "../../api/userApi";

import { useNavigate } from "react-router-dom";
import { clearOrder } from "../../redux/order/orderSlice";
import type { RootState } from "../../redux/store/store";
import { useState } from "react";

function OrderConfirmPage() {
  const navigate = useNavigate();

  const order = useSelector((state: RootState) => state.order);

  const dispatch = useDispatch();

  const finalTotal = useSelector(selectFinalTotal);
  const originalTotal = useSelector(selectOriginalTotal);
  const discountTotal = useSelector(selectTotalDiscount);
  const pointDiscount = useSelector(selectPointDiscount);

  const [showEmailWarning, setShowEmailWarning] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  const handleResendEmail = async () => {
    try {
      setIsResendingEmail(true);
      await resendVerifyEmail();
      alert("Email xác thực đã được gửi lại. Vui lòng kiểm tra hộp thư của bạn.");
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi gửi email. Vui lòng thử lại.");
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleSubmitOrder = async () => {
    try {
      if (!order.isSubmitting) return;

      const variantIds = order.items.map((item) => item.variantId);

      const earnedPoints = finalTotal / 10000;

      const resOrder = await createOrder({
        address: order.customer.shippingAddress,
        email: order.customer.email,
        name: order.customer.fullName,
        phone: order.customer.phone,
        paymentMethod: order.paymentMethod.id,
        shippingFee: 0,
        totalPrice: finalTotal,
        earnedPoints,
        item: order.items,
        note: order.note,
        usedPoints: order.pointDiscount?.value,
        voucherId: order.voucher?.id,
        pointDiscount: pointDiscount,
      });

      variantIds.map(async (v) => {
        dispatch(removeItem(v));
        await removeProductToCart(v);
      });

      if (order.paymentMethod.code === "VNPAY") {
        const resPayment = await createVNPayUrl({
          orderId: resOrder.orderId,
          amount: resOrder.totalPrice,
        });

        window.location.href = resPayment.url;
      } else {
        await createPayment({
          orderId: resOrder.orderId,
          amount: resOrder.totalPrice,
        });

        navigate(
          `/payment/notification?order=${resOrder.orderId}&amount=${resOrder.totalPrice}&method=${"COD"}`,
        );
      }

      dispatch(clearOrder());
    } catch (error: any) {
      console.log(error);
      
      // Kiểm tra nếu lỗi là email chưa xác thực
      if (error?.response?.data?.type === "email_not_verified") {
        setShowEmailWarning(true);
      } else {
        alert(error?.response?.data?.message || "Có lỗi xảy ra khi đặt hàng");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* Thông báo email chưa xác thực */}
      {showEmailWarning && (
        <div className="lg:col-span-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <svg
                className="w-6 h-6 text-yellow-600 dark:text-yellow-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-2">
                Email chưa được xác thực
              </h3>
              <p className="text-yellow-700 dark:text-yellow-400 mb-4">
                Bạn cần xác thực email trước khi có thể đặt hàng. Vui lòng kiểm tra hộp thư của bạn và nhấp vào link xác thực.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleResendEmail}
                  disabled={isResendingEmail}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResendingEmail ? "Đang gửi..." : "Gửi lại email xác thực"}
                </button>
                <button
                  onClick={() => setShowEmailWarning(false)}
                  className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-medium border border-slate-300 dark:border-slate-600 transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="lg:col-span-2 space-y-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Xác nhận đơn hàng
        </h1>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm">
          <h2 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">
            Sản phẩm
          </h2>
          <div className="space-y-4">
            {order.items.map((i) => {
              const totalPrice = i.price * i.quantity;

              return (
                <div className="flex items-center gap-4">
                  <img
                    alt={i.name}
                    className="w-16 h-16 object-cover rounded-lg bg-slate-100 dark:bg-slate-700"
                    src={i.image_url}
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{i.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {i.color}, Size: {i.size}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {" "}
                    {formatMoneyString(
                      String(
                        i.sale
                          ? i.sale.discount_type === "fixed"
                            ? totalPrice - i.sale.discount_value
                            : totalPrice -
                              totalPrice * (i.sale.discount_value / 100)
                          : totalPrice,
                      ),
                    )}
                    ₫
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">
              Địa chỉ giao hàng
            </h2>
            <div className="space-y-2 text-slate-600 dark:text-slate-300">
              <p className="font-semibold">{order.customer.fullName}</p>
              <p>{order.customer.phone}</p>
              <p>{order.customer.shippingAddress}</p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">
              Phương thức
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MdLocalShipping className="text-slate-500 dark:text-slate-400" />
                <span className="text-slate-600 dark:text-slate-300">
                  Giao hàng tiêu chuẩn
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-600 dark:text-slate-300">
                  {order.paymentMethod.code}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
            Tóm tắt đơn hàng
          </h2>
          <div className="space-y-3 text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>Tạm tính</span>
              <span>{formatMoneyString(String(originalTotal))}₫</span>
            </div>
            <div className="flex justify-between">
              <span>Phí vận chuyển</span>
              <span>0₫</span>
            </div>
            <div className="flex justify-between">
              <span>Giảm giá</span>
              <span>-{formatMoneyString(String(discountTotal))}₫</span>
            </div>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 my-4" />
          <div className="flex justify-between items-center text-slate-900 dark:text-white">
            <span className="font-bold text-lg">Tổng cộng</span>
            <span className="font-bold text-2xl text-primary">
              {formatMoneyString(String(finalTotal))}₫
            </span>
          </div>
        </div>
        <button
          onClick={() => {
            handleSubmitOrder();
          }}
          className="w-full bg-primary text-white font-bold py-4 px-6 rounded-lg hover:bg-green-600 transition-colors duration-300 flex items-center justify-center gap-2"
        >
          <span>Xác nhận Đặt hàng</span>
        </button>
      </div>
    </div>
  );
}

export default OrderConfirmPage;
