import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from 'react';
import { Modal } from 'antd';
import { IoClose } from 'react-icons/io5';
import { FiSearch, FiTrash2, FiPackage } from 'react-icons/fi';
import { searchProductWithVariants } from '../../api/productApi';
import { getAllPaymentMethoods } from '../../api/paymentMethoodApi';
import { applyVoucherByCode } from '../../api/voucherApi';
import { createOrderByAdmin } from '../../api/orderApi';
import { useToast } from '../../hook/useToast';

interface ProductVariant {
  id: number;
  stock: number;
  image_url: string | null;
  color: { id: number; name_color: string; hex: string } | null;
  size: { id: number; Symbol: string } | null;
}

interface SearchProduct {
  id: number;
  name: string;
  image_url: string[];
  price: number;
  finalPrice: number;
  variants: ProductVariant[];
}

interface OrderItem {
  variantId: number;
  productId: number;
  productName: string;
  image: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  maxStock: number;
  colorHex: string;
}

interface VoucherApplied {
  id: number;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
}

interface PaymentMethod {
  id: number;
  name: string;
  code: string;
}

interface OrderCreateFormProps {
  isOpenModal: boolean;
  setIsOpenModal: Dispatch<SetStateAction<boolean>>;
  onSuccess?: () => void;
}

function OrderCreateForm({ isOpenModal, setIsOpenModal, onSuccess }: OrderCreateFormProps) {
  const { showToast } = useToast();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  const [receiverName, setReceiverName] = useState('');
  const [receiverEmail, setReceiverEmail] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [receiverNote, setReceiverNote] = useState('');

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<number | ''>('');
  const [shippingFee, setShippingFee] = useState<number>(0);

  const [voucherCode, setVoucherCode] = useState('');
  const [voucherApplied, setVoucherApplied] = useState<VoucherApplied | null>(null);
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getAllPaymentMethoods()
      .then((res) => {
        const data = res?.data ?? res;
        setPaymentMethods(Array.isArray(data) ? data : []);
      })
      .catch(() => setPaymentMethods([]));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchKeyword(value);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (!value.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    searchDebounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchProductWithVariants(value.trim());
        const data = res?.data ?? res;
        setSearchResults(Array.isArray(data) ? data : []);
        setShowDropdown(true);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  }, []);

  const handleAddVariant = (product: SearchProduct, variant: ProductVariant) => {
    if (variant.stock === 0) return;
    const image = variant.image_url ?? (product.image_url.length > 0 ? product.image_url[0] : '');
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.variantId === variant.id);
      if (existing) {
        return prev.map((i) =>
          i.variantId === variant.id
            ? { ...i, quantity: Math.min(i.quantity + 1, variant.stock) }
            : i,
        );
      }
      return [
        ...prev,
        {
          variantId: variant.id,
          productId: product.id,
          productName: product.name,
          image: image ?? '',
          color: variant.color?.name_color ?? '',
          colorHex: variant.color?.hex ?? '#ccc',
          size: variant.size?.Symbol ?? '',
          price: product.finalPrice,
          quantity: 1,
          maxStock: variant.stock,
        },
      ];
    });
    setShowDropdown(false);
    setSearchKeyword('');
    setSearchResults([]);
  };

  const handleQuantityChange = (variantId: number, qty: number) => {
    setOrderItems((prev) =>
      prev.map((i) => (i.variantId === variantId ? { ...i, quantity: qty } : i)),
    );
  };

  const handleRemoveItem = (variantId: number) => {
    setOrderItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const voucherDiscount = (() => {
    if (!voucherApplied) return 0;
    if (voucherApplied.discount_type === 'percent') {
      return Math.round((subtotal * voucherApplied.discount_value) / 100);
    }
    return voucherApplied.discount_value;
  })();

  const total = Math.max(0, subtotal + shippingFee - voucherDiscount);

  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return;
    setIsApplyingVoucher(true);
    try {
      const res = await applyVoucherByCode(voucherCode.trim(), subtotal);
      const data = res?.data ?? res;
      setVoucherApplied({
        id: data.id,
        discount_type: data.discount_type,
        discount_value: Number(data.discount_value),
      });
      showToast('Áp dụng voucher thành công!', 'success');
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Voucher không hợp lệ';
      showToast(msg, 'error');
      setVoucherApplied(null);
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  const resetForm = () => {
    setSearchKeyword('');
    setSearchResults([]);
    setShowDropdown(false);
    setOrderItems([]);
    setReceiverName('');
    setReceiverEmail('');
    setReceiverPhone('');
    setReceiverAddress('');
    setReceiverNote('');
    setSelectedPayment('');
    setShippingFee(0);
    setVoucherCode('');
    setVoucherApplied(null);
  };

  const handleSubmit = async () => {
    if (orderItems.length === 0) {
      showToast('Vui lòng thêm ít nhất 1 sản phẩm vào đơn hàng', 'error');
      return;
    }
    if (!receiverName.trim()) { showToast('Vui lòng nhập tên người nhận', 'error'); return; }
    if (!receiverEmail.trim()) { showToast('Vui lòng nhập email người nhận', 'error'); return; }
    if (!receiverPhone.trim()) { showToast('Vui lòng nhập số điện thoại người nhận', 'error'); return; }
    if (!receiverAddress.trim()) { showToast('Vui lòng nhập địa chỉ giao hàng', 'error'); return; }
    if (!selectedPayment) { showToast('Vui lòng chọn phương thức thanh toán', 'error'); return; }

    setIsSubmitting(true);
    try {
      await createOrderByAdmin({
        receiver_name: receiverName.trim(),
        receiver_email: receiverEmail.trim(),
        receiver_phone: receiverPhone.trim(),
        receiver_address: receiverAddress.trim(),
        receiver_note: receiverNote.trim() || undefined,
        paymentMethod: selectedPayment as number,
        totalPrice: total,
        shippingFee,
        voucherId: voucherApplied?.id,
        item: orderItems.map((i) => ({
          variantId: i.variantId,
          price: i.price,
          quantity: i.quantity,
        })),
      });
      showToast('Tạo đơn hàng thành công!', 'success');
      resetForm();
      setIsOpenModal(false);
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Tạo đơn hàng thất bại';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = 'w-full px-4 py-2 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm';
  const cardClass = 'bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5';
  const labelClass = 'block text-xs font-semibold mb-1 text-text-muted-light dark:text-text-muted-dark uppercase tracking-wide';

  return (
    <Modal
      open={isOpenModal}
      onCancel={() => { setIsOpenModal(false); resetForm(); }}
      closable={false}
      footer={null}
      width={1100}
      styles={{ body: { padding: 0 } }}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-border-light dark:border-border-dark">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <FiPackage className="text-primary" />
          Tạo đơn hàng mới
        </h2>
        <button
          onClick={() => { setIsOpenModal(false); resetForm(); }}
          className="text-text-muted-light dark:text-text-muted-dark hover:text-red-500 transition-colors"
        >
          <IoClose size={20} />
        </button>
      </div>

      <div className="p-6 grid grid-cols-3 gap-5 max-h-[80vh] overflow-y-auto">
        <div className="col-span-2 flex flex-col gap-5">

          <div className={cardClass}>
            <h3 className="font-bold mb-4 text-sm">Thông tin người nhận</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Họ tên *</label>
                <input className={inputClass} placeholder="Nguyễn Văn A" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input className={inputClass} type="email" placeholder="example@email.com" value={receiverEmail} onChange={(e) => setReceiverEmail(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Số điện thoại *</label>
                <input className={inputClass} placeholder="0901234567" value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Địa chỉ *</label>
                <input className={inputClass} placeholder="123 Đường ABC, Quận 1, TP.HCM" value={receiverAddress} onChange={(e) => setReceiverAddress(e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className={labelClass}>Ghi chú</label>
                <textarea className={inputClass + ' resize-none'} rows={2} placeholder="Ghi chú thêm cho đơn hàng..." value={receiverNote} onChange={(e) => setReceiverNote(e.target.value)} />
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="font-bold mb-4 text-sm">Sản phẩm</h3>
            <div className="relative mb-4" ref={dropdownRef}>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted-light dark:text-text-muted-dark" />
                <input
                  className={inputClass + ' pl-9'}
                  placeholder="Tìm kiếm sản phẩm theo tên..."
                  value={searchKeyword}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                />
                {isSearching && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted-light dark:text-text-muted-dark">Đang tìm...</span>
                )}
              </div>

              {showDropdown && searchResults.length > 0 && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl shadow-xl max-h-80 overflow-y-auto">
                  {searchResults.map((product) => {
                    const productThumb = product.image_url?.[0] ?? '';
                    return (
                      <div key={product.id} className="border-b border-border-light dark:border-border-dark last:border-0">
                        {/* Product header row with thumbnail */}
                        <div className="px-3 py-2 bg-background-light dark:bg-background-dark flex items-center gap-3">
                          {productThumb ? (
                            <img
                              src={productThumb}
                              alt={product.name}
                              className="w-9 h-9 rounded-lg object-cover border border-border-light dark:border-border-dark flex-shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-border-light dark:bg-border-dark flex items-center justify-center flex-shrink-0">
                              <FiPackage size={14} className="opacity-40" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold truncate">{product.name}</p>
                            <p className="text-xs text-primary font-semibold">{product.finalPrice.toLocaleString('vi-VN')}đ</p>
                          </div>
                        </div>

                        {/* Variant rows */}
                        {product.variants.map((variant) => {
                          const isOutOfStock = variant.stock === 0;
                          const variantImg = variant.image_url ?? productThumb;
                          return (
                            <button
                              key={variant.id}
                              disabled={isOutOfStock}
                              onClick={() => handleAddVariant(product, variant)}
                              className={`w-full flex items-center gap-3 pl-6 pr-4 py-2 text-left transition-colors ${isOutOfStock ? 'opacity-40 cursor-not-allowed' : 'hover:bg-primary/5 cursor-pointer'}`}
                            >
                              {/* Variant image */}
                              {variantImg ? (
                                <img
                                  src={variantImg}
                                  alt=""
                                  className="w-7 h-7 rounded-md object-cover border border-border-light dark:border-border-dark flex-shrink-0"
                                />
                              ) : (
                                <span
                                  className="w-7 h-7 rounded-md border border-border-light dark:border-border-dark flex-shrink-0"
                                  style={{ backgroundColor: variant.color?.hex ?? '#ccc' }}
                                />
                              )}
                              {/* Color dot + name */}
                              <span
                                className="w-3 h-3 rounded-full border border-border-light dark:border-border-dark flex-shrink-0"
                                style={{ backgroundColor: variant.color?.hex ?? '#ccc' }}
                              />
                              <span className="text-xs flex-1">
                                <span className="font-medium">{variant.color?.name_color ?? 'N/A'}</span>
                                {variant.size && (
                                  <span className="ml-2 px-1.5 py-0.5 bg-background-light dark:bg-background-dark rounded text-text-muted-light dark:text-text-muted-dark border border-border-light dark:border-border-dark">
                                    {variant.size.Symbol}
                                  </span>
                                )}
                              </span>
                              <span className={`text-xs font-semibold whitespace-nowrap ${isOutOfStock ? 'text-red-400' : 'text-green-500'}`}>
                                {isOutOfStock ? 'Hết hàng' : `Còn ${variant.stock}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}

              {showDropdown && searchResults.length === 0 && !isSearching && searchKeyword.trim() && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl shadow-xl px-4 py-3 text-sm text-text-muted-light dark:text-text-muted-dark">
                  Không tìm thấy sản phẩm nào
                </div>
              )}
            </div>

            {orderItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-text-muted-light dark:text-text-muted-dark gap-2">
                <FiPackage size={32} className="opacity-30" />
                <span className="text-sm">Chưa có sản phẩm nào. Tìm kiếm và thêm sản phẩm bên trên.</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-light dark:border-border-dark text-text-muted-light dark:text-text-muted-dark text-xs uppercase">
                      <th className="py-2 px-3 text-left font-medium">Sản phẩm</th>
                      <th className="py-2 px-3 text-left font-medium">Phân loại</th>
                      <th className="py-2 px-3 text-right font-medium">Đơn giá</th>
                      <th className="py-2 px-3 text-center font-medium">Số lượng</th>
                      <th className="py-2 px-3 text-right font-medium">Thành tiền</th>
                      <th className="py-2 px-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderItems.map((item) => (
                      <tr key={item.variantId} className="border-b border-border-light dark:border-border-dark">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            {item.image ? (
                              <img src={item.image} alt={item.productName} className="w-10 h-10 rounded-lg object-cover border border-border-light dark:border-border-dark flex-shrink-0" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark flex items-center justify-center flex-shrink-0">
                                <FiPackage className="opacity-30" />
                              </div>
                            )}
                            <span className="font-medium text-xs line-clamp-2">{item.productName}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            {item.color && (
                              <>
                                <span className="w-3.5 h-3.5 rounded-full border border-border-light dark:border-border-dark flex-shrink-0" style={{ backgroundColor: item.colorHex }} />
                                <span className="text-xs">{item.color}</span>
                              </>
                            )}
                            {item.size && (
                              <span className="text-xs px-1.5 py-0.5 bg-background-light dark:bg-background-dark rounded border border-border-light dark:border-border-dark">{item.size}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right text-xs font-semibold">{item.price.toLocaleString('vi-VN')}đ</td>
                        <td className="py-3 px-3">
                          <div className="flex justify-center">
                            <input
                              type="number"
                              min={1}
                              max={item.maxStock}
                              value={item.quantity}
                              onChange={(e) => {
                                const val = Math.max(1, Math.min(item.maxStock, Number(e.target.value)));
                                handleQuantityChange(item.variantId, val);
                              }}
                              className="w-16 text-center px-2 py-1 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                            />
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right text-xs font-bold text-primary">{(item.price * item.quantity).toLocaleString('vi-VN')}đ</td>
                        <td className="py-3 px-3">
                          <button onClick={() => handleRemoveItem(item.variantId)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-500 transition-colors">
                            <FiTrash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-1 flex flex-col gap-5">
          <div className={cardClass}>
            <h3 className="font-bold mb-4 text-sm">Tóm tắt đơn hàng</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted-light dark:text-text-muted-dark">Tạm tính</span>
                <span className="font-medium">{subtotal.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-text-muted-light dark:text-text-muted-dark">Phí vận chuyển</span>
                <input
                  type="number"
                  min={0}
                  value={shippingFee}
                  onChange={(e) => setShippingFee(Math.max(0, Number(e.target.value)))}
                  className="w-28 text-right px-2 py-1 rounded-lg bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                />
              </div>
              {voucherApplied && (
                <div className="flex justify-between text-green-500">
                  <span>Giảm giá voucher</span>
                  <span className="font-medium">-{voucherDiscount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div className="border-t border-border-light dark:border-border-dark pt-3 flex justify-between">
                <span className="font-bold">Tổng cộng</span>
                <span className="font-bold text-primary text-base">{total.toLocaleString('vi-VN')}đ</span>
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="font-bold mb-4 text-sm">Voucher</h3>
            <div className="flex gap-2">
              <input
                className={inputClass + ' flex-1'}
                placeholder="Nhập mã voucher..."
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === 'Enter') handleApplyVoucher(); }}
                disabled={!!voucherApplied}
              />
              {voucherApplied ? (
                <button
                  onClick={() => { setVoucherApplied(null); setVoucherCode(''); }}
                  className="px-3 py-2 rounded-lg bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500/20 transition-colors whitespace-nowrap"
                >
                  Xóa
                </button>
              ) : (
                <button
                  onClick={handleApplyVoucher}
                  disabled={isApplyingVoucher || !voucherCode.trim()}
                  className="px-3 py-2 rounded-lg bg-primary text-slate-900 text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {isApplyingVoucher ? '...' : 'Áp dụng'}
                </button>
              )}
            </div>
            {voucherApplied && (
              <div className="mt-2 p-2 bg-green-500/10 rounded-lg text-xs text-green-600 dark:text-green-400 font-medium">
                ✓ Voucher đã áp dụng: -{voucherApplied.discount_type === 'percent' ? `${voucherApplied.discount_value}%` : `${Number(voucherApplied.discount_value).toLocaleString('vi-VN')}đ`}
              </div>
            )}
          </div>

          <div className={cardClass}>
            <h3 className="font-bold mb-4 text-sm">Thanh toán & Giao hàng</h3>
            <div>
              <label className={labelClass}>Phương thức thanh toán *</label>
              <select
                className={inputClass}
                value={selectedPayment}
                onChange={(e) => setSelectedPayment(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Chọn phương thức --</option>
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.id}>{pm.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-primary text-slate-900 font-bold text-sm hover:bg-primary/90 disabled:opacity-50 transition-all hover:shadow-lg hover:shadow-primary/20"
            >
              {isSubmitting ? 'Đang tạo đơn hàng...' : 'Tạo đơn hàng'}
            </button>
            <button
              onClick={() => { setIsOpenModal(false); resetForm(); }}
              className="w-full py-3 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium hover:bg-background-light dark:hover:bg-background-dark transition-colors"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default OrderCreateForm;
