import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

import { formatMoneyString } from "../../utils/formatPrice";

import {
  selectFinalTotal,
  selectOriginalTotal,
  selectPointDiscount,
  selectSubTotalAfterSale,
  selectVoucherDiscount,
} from "../../redux/order/orderSelector";

import { MdOutlineStars, MdCheckCircle, MdCancel } from "react-icons/md";
import { IoMdArrowBack } from "react-icons/io";

import { getAllPointRules } from "../../api/pointApi";
import { getVoucherByCode } from "../../api/voucherApi";
import { getInfoUser } from "../../api/userApi";

import {
  setInfo,
  setPoint,
  setVoucherForOrder,
} from "../../redux/order/orderSlice";

import type { RootState } from "../../redux/store/store";
import type { PointType } from "../../type/PointType";

function DeliveryInfoPage() {
  const [dataPointRules, setDataPointRules] = useState<PointType[]>([]);
  const [voucherMsg, setVoucherMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);
  const [pointMsg, setPointMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);

  const order = useSelector((state: RootState) => state.order);
  const user = useSelector((state: RootState) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const finalTotal = useSelector(selectFinalTotal);
  const saleTotal = useSelector(selectSubTotalAfterSale);
  const pointDiscount = useSelector(selectPointDiscount);
  const voucherDiscount = useSelector(selectVoucherDiscount);

  const [input, setInput] = useState<{
    name: string;
    email: string;
    phone: string;
    address: string;
    voucher: string;
    point: string;
  }>({ point: "", voucher: "", address: "", email: "", name: "", phone: "" });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof input, string>>
  >({});

  useEffect(() => {
    const prefill = async () => {
      try {
        const res = await getInfoUser();
        const data = res.data;
        setInput((prev) => ({
          ...prev,
          name: data?.name || prev.name,
          email: data?.email || prev.email,
          phone: data?.phone || prev.phone,
          address: data?.address || prev.address,
        }));
      } catch {}
    };
    if (user.isAuthenticated) prefill();
  }, [user.isAuthenticated]);

  const getDataPointRules = async () => {
    try {
      const resPointRules = await getAllPointRules();
      console.log(resPointRules);

      setDataPointRules(resPointRules.data);
    } catch {}
  };

  // Áp dụng voucher — dùng saleTotal (sau khi trừ sale) làm giá trị tối thiểu
  const handleApplyVoucher = async () => {
    if (!input.voucher.trim()) {
      setVoucherMsg({ text: "Vui lòng nhập mã voucher", ok: false });
      return;
    }
    setIsApplyingVoucher(true);
    setVoucherMsg(null);
    try {
      const resVoucher = await getVoucherByCode(
        input.voucher.trim().toUpperCase(),
        saleTotal,
      );
      dispatch(setVoucherForOrder(resVoucher.data));
      setVoucherMsg({ text: "Áp dụng voucher thành công!", ok: true });
    } catch (error: any) {
      const msg = error?.response?.data?.message || "Mã voucher không hợp lệ";
      setVoucherMsg({ text: msg, ok: false });
      dispatch(setVoucherForOrder(null));
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  const handleRemoveVoucher = () => {
    dispatch(setVoucherForOrder(null));
    setInput((prev) => ({ ...prev, voucher: "" }));
    setVoucherMsg(null);
  };

  // Áp dụng điểm — tìm rule phù hợp (điểm nhập >= required_points của rule)
  const handleApplyPoint = () => {
    const pointValue = Number(input.point);
    setPointMsg(null);

    if (!pointValue || pointValue <= 0) {
      setPointMsg({ text: "Vui lòng nhập số điểm muốn dùng", ok: false });
      return;
    }

    const userPoints = user.user?.points ?? 0;
    if (pointValue > userPoints) {
      setPointMsg({ text: `Bạn chỉ có ${userPoints} điểm`, ok: false });
      return;
    }

    const matchedRules = dataPointRules
      .filter((r) => r.point <= pointValue)
      .sort((a, b) => b.point - a.point);

    const rule = matchedRules[0];

    console.log(dataPointRules);
    console.log(matchedRules);
    console.log(rule);

    if (!rule) {
      const minRule = dataPointRules.sort((a, b) => a.point - b.point)[0];
      setPointMsg({
        text: `Cần tối thiểu ${minRule?.point ?? 0} điểm để áp dụng`,
        ok: false,
      });
      return;
    }

    dispatch(
      setPoint({ type: rule.discount_type, value: rule.discount_value }),
    );
    setPointMsg({
      text: `Đã áp dụng ${pointValue} điểm — giảm ${
        rule.discount_type === "fixed"
          ? formatMoneyString(String(rule.discount_value)) + "đ"
          : rule.discount_value + "%"
      }`,
      ok: true,
    });
  };

  const handleRemovePoint = () => {
    dispatch(setPoint({ type: "fixed", value: 0 }));
    setInput((prev) => ({ ...prev, point: "" }));
    setPointMsg(null);
  };

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmitInfo() {
    const newErrors: Partial<typeof errors> = {};
    if (!input.name.trim()) newErrors.name = "Vui lòng nhập tên người nhận";
    if (!input.email.trim()) newErrors.email = "Vui lòng nhập email người nhận";
    if (!input.phone.trim()) newErrors.phone = "Vui lòng nhập số điện thoại";
    if (!input.address.trim())
      newErrors.address = "Vui lòng nhập địa chỉ giao hàng";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      setInfo({
        email: input.email.trim(),
        fullName: input.name.trim(),
        phone: input.phone.trim(),
        shippingAddress: input.address.trim(),
      }),
    );
    navigate("/payment/pay");
  }

  useEffect(() => {
    getDataPointRules();
  }, []);

  const inputClass =
    "form-input flex h-12 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg border border-border-light bg-surface-light p-3 text-sm font-normal placeholder:text-gray-400 focus:border-primary focus:outline-0 focus:ring-2 focus:ring-primary/20 dark:border-border-dark dark:bg-surface-dark";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-16">
      {/* Left: Form */}
      <div className="lg:col-span-2">
        <p className="text-3xl font-black leading-tight tracking-tight">
          Thông tin giao hàng
        </p>
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium">Họ và tên *</p>
              <input
                className={inputClass}
                placeholder="Nhập họ tên đầy đủ"
                name="name"
                onChange={handleInputChange}
                value={input.name}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </label>
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium">Số điện thoại *</p>
              <input
                className={inputClass}
                placeholder="Nhập số điện thoại"
                name="phone"
                onChange={handleInputChange}
                value={input.phone}
              />
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              )}
            </label>
          </div>
          <label className="flex flex-col">
            <p className="pb-2 text-sm font-medium">Địa chỉ Email *</p>
            <input
              className={inputClass}
              placeholder="example@email.com"
              type="email"
              name="email"
              onChange={handleInputChange}
              value={input.email}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </label>
          <label className="flex flex-col">
            <p className="pb-2 text-sm font-medium">Địa chỉ giao hàng *</p>
            <input
              className={inputClass}
              placeholder="Số nhà, tên đường, Phường/Xã, Quận/Huyện, Tỉnh/Thành phố"
              name="address"
              onChange={handleInputChange}
              value={input.address}
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address}</p>
            )}
          </label>
          <div className="flex items-center justify-between border-t border-border-light pt-6 dark:border-border-dark">
            <p
              onClick={() => navigate(-1)}
              className="text-sm cursor-pointer font-medium text-slate-600 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-1"
            >
              <IoMdArrowBack className="text-base" /> Quay lại
            </p>
            <button
              onClick={handleSubmitInfo}
              className="flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-8 text-base font-bold text-white transition-all hover:bg-primary/90"
            >
              Tiếp tục đến thanh toán
            </button>
          </div>
        </div>
      </div>

      {/* Right: Summary */}
      <div className="lg:col-span-1">
        <div className="sticky top-28">
          <div className="rounded-xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark p-6">
            <h2 className="text-xl font-bold mb-6">Tóm tắt đơn hàng</h2>

            {/* Items */}
            <div className="space-y-4">
              {order.items.map((i) => {
                const totalPrice = i.price * i.quantity;
                const displayPrice = i.sale
                  ? i.sale.discount_type === "fixed"
                    ? totalPrice - i.sale.discount_value
                    : totalPrice - totalPrice * (i.sale.discount_value / 100)
                  : totalPrice;
                return (
                  <div key={i.variantId} className="flex items-center gap-4">
                    <div className="relative flex-shrink-0">
                      <img
                        className="h-16 w-16 rounded-lg object-cover"
                        src={i.image_url}
                        alt={i.name}
                      />
                      <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary/60 text-xs font-bold text-white">
                        {i.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{i.name}</p>
                      <p className="text-xs text-subtle-light dark:text-subtle-dark">
                        Size: {i.size} · Màu: {i.color}
                      </p>
                    </div>
                    <p className="font-semibold text-sm whitespace-nowrap">
                      {formatMoneyString(String(displayPrice))}₫
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="my-5 h-px bg-border-light dark:bg-border-dark" />

            {/* Voucher */}
            <div className="mb-4">
              <p className="text-sm font-bold mb-2">Mã Voucher</p>
              {order.voucher ? (
                <div className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <MdCheckCircle className="text-green-500 flex-shrink-0" />
                    <span className="text-sm font-medium text-green-700 dark:text-green-400">
                      Voucher đã áp dụng — giảm{" "}
                      {order.voucher.discount_type === "fixed"
                        ? formatMoneyString(
                            String(order.voucher.discount_value),
                          ) + "đ"
                        : order.voucher.discount_value + "%"}
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveVoucher}
                    className="text-red-400 hover:text-red-600 ml-2"
                  >
                    <MdCancel size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      className="form-input flex w-full flex-1 rounded-lg text-text-light dark:text-text-dark focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark h-11 placeholder:text-subtle-light dark:placeholder:text-subtle-dark px-4 text-sm uppercase"
                      placeholder="Nhập mã voucher"
                      type="text"
                      name="voucher"
                      value={input.voucher}
                      onChange={handleInputChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleApplyVoucher();
                      }}
                    />
                    <button
                      onClick={handleApplyVoucher}
                      disabled={isApplyingVoucher}
                      className="flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap"
                    >
                      {isApplyingVoucher ? "..." : "Áp dụng"}
                    </button>
                  </div>
                  {voucherMsg && (
                    <p
                      className={`text-xs mt-1.5 flex items-center gap-1 ${voucherMsg.ok ? "text-green-600" : "text-red-500"}`}
                    >
                      {voucherMsg.ok ? <MdCheckCircle /> : <MdCancel />}
                      {voucherMsg.text}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Points */}
            <div className="bg-primary/5 dark:bg-primary/10 rounded-lg p-4 border border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MdOutlineStars className="text-primary" size={28} />
                  <div>
                    <p className="text-sm font-bold">Dùng điểm tích lũy</p>
                    <p className="text-xs text-subtle-light dark:text-subtle-dark">
                      Bạn có{" "}
                      <span className="text-primary font-bold">
                        {user.user?.points ?? 0}
                      </span>{" "}
                      điểm
                    </p>
                  </div>
                </div>
              </div>

              {pointDiscount > 0 ? (
                <div className="mt-3 flex items-center justify-between bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <MdCheckCircle className="text-green-500 flex-shrink-0" />
                    <span className="text-xs font-medium text-green-700 dark:text-green-400">
                      {pointMsg?.text ||
                        `Đã áp dụng điểm — giảm ${formatMoneyString(String(pointDiscount))}đ`}
                    </span>
                  </div>
                  <button
                    onClick={handleRemovePoint}
                    className="text-red-400 hover:text-red-600 ml-2"
                  >
                    <MdCancel size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      className="form-input w-28 rounded-lg text-xs text-text-light dark:text-text-dark border border-border-light dark:border-border-dark bg-white dark:bg-card-dark h-9 px-3"
                      placeholder="Số điểm"
                      type="number"
                      min={0}
                      max={user.user?.points ?? 0}
                      name="point"
                      value={input.point}
                      onChange={handleInputChange}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleApplyPoint();
                      }}
                    />
                    <button
                      onClick={handleApplyPoint}
                      className="flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white hover:opacity-90 transition-opacity"
                    >
                      Áp dụng
                    </button>
                  </div>
                  {pointMsg && (
                    <p
                      className={`text-xs mt-1.5 flex items-center gap-1 ${pointMsg.ok ? "text-green-600" : "text-red-500"}`}
                    >
                      {pointMsg.ok ? <MdCheckCircle /> : <MdCancel />}
                      {pointMsg.text}
                    </p>
                  )}
                  {dataPointRules.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-primary/10 space-y-1">
                      {dataPointRules.map((r) => (
                        <p
                          key={r.id}
                          className="text-[11px] text-subtle-light/70 dark:text-subtle-dark/50 flex items-start gap-1.5"
                        >
                          <span className="mt-1 block h-1 w-1 shrink-0 rounded-full bg-subtle-light/40" />
                          {r.point} điểm ={" "}
                          {r.discount_type === "fixed"
                            ? formatMoneyString(String(r.discount_value)) + "đ"
                            : r.discount_value + "%"}
                        </p>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="my-5 h-px bg-border-light dark:bg-border-dark" />

            {/* Price summary */}
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-subtle-light dark:text-subtle-dark">
                  Tạm tính
                </span>
                <span className="font-medium">
                  {formatMoneyString(String(saleTotal))}₫
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-subtle-light dark:text-subtle-dark">
                  Phí vận chuyển
                </span>
                <span className="font-medium">0₫</span>
              </div>
              {voucherDiscount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Giảm giá voucher</span>
                  <span className="font-medium">
                    -{formatMoneyString(String(voucherDiscount))}₫
                  </span>
                </div>
              )}
              {pointDiscount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Điểm tích lũy</span>
                  <span className="font-medium">
                    -{formatMoneyString(String(pointDiscount))}₫
                  </span>
                </div>
              )}
            </div>

            <div className="my-5 h-px bg-border-light dark:bg-border-dark" />

            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">Tổng cộng</span>
              <span className="text-2xl font-black tracking-tight text-primary">
                {formatMoneyString(String(finalTotal))}₫
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeliveryInfoPage;
