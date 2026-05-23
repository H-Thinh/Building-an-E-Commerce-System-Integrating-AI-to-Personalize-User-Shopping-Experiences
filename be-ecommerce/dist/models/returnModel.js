"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
/**
 * Tính số tiền hoàn trả đúng cho 1 order item
 *
 * Công thức:
 *   itemSubtotal   = price × quantity
 *   orderSubtotal  = tổng tất cả items trong đơn
 *   voucherDiscount = giảm giá voucher (percent hoặc fixed)
 *   pointDiscount  = giảm giá từ điểm thưởng
 *   totalDiscount  = voucherDiscount + pointDiscount
 *
 *   Tỷ lệ item trong đơn = itemSubtotal / orderSubtotal
 *   Phần giảm giá phân bổ cho item = totalDiscount × tỷ lệ
 *   Số tiền hoàn = itemSubtotal - phần giảm giá phân bổ
 */
const calculateRefundAmount = async (tx, orderItemId) => {
    const orderItem = await tx.orderItem.findUnique({
        where: { id: orderItemId },
        include: {
            order: {
                include: {
                    items: true,
                    voucher: true,
                },
            },
        },
    });
    if (!orderItem)
        throw new Error("OrderItem not found");
    const order = orderItem.order;
    const itemSubtotal = Number(orderItem.price) * orderItem.quantity;
    // Tổng tiền tất cả items (chưa trừ giảm giá)
    const orderSubtotal = order.items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
    if (orderSubtotal === 0)
        return 0;
    // Tính giảm giá voucher
    let voucherDiscount = 0;
    if (order.voucher) {
        if (order.voucher.discount_type === "percent") {
            voucherDiscount = (orderSubtotal * Number(order.voucher.discount_value)) / 100;
        }
        else {
            voucherDiscount = Number(order.voucher.discount_value);
        }
    }
    // Giảm giá từ điểm thưởng
    const pointDiscount = Number(order.point_discount_amount ?? 0);
    // Tổng giảm giá
    const totalDiscount = voucherDiscount + pointDiscount;
    // Tỷ lệ item trong đơn
    const itemRatio = itemSubtotal / orderSubtotal;
    // Phần giảm giá phân bổ cho item này
    const itemDiscount = totalDiscount * itemRatio;
    // Số tiền thực tế hoàn cho item
    const refundAmount = Math.max(0, itemSubtotal - itemDiscount);
    console.log(`💰 Refund calculation for orderItem #${orderItemId}:`);
    console.log(`   itemSubtotal   = ${itemSubtotal}`);
    console.log(`   orderSubtotal  = ${orderSubtotal}`);
    console.log(`   voucherDiscount= ${voucherDiscount}`);
    console.log(`   pointDiscount  = ${pointDiscount}`);
    console.log(`   itemRatio      = ${itemRatio.toFixed(4)}`);
    console.log(`   itemDiscount   = ${itemDiscount.toFixed(2)}`);
    console.log(`   refundAmount   = ${refundAmount.toFixed(2)}`);
    return Math.round(refundAmount);
};
const approveReturnByAdminId = async (id, status, adminNote) => {
    return PrismaClient_1.default.$transaction(async (tx) => {
        const existing = await tx.return.findUnique({
            where: { id },
            include: {
                orderItems: true,
            },
        });
        if (!existing)
            throw new Error("Return not found");
        if (existing.status !== "PENDING") {
            throw new Error("Return already processed");
        }
        const updatedReturn = await tx.return.update({
            where: { id },
            data: { status, adminNote },
        });
        const orderId = existing.orderItems.orderId;
        if (status === "APPROVED") {
            const payment = await tx.payment.findFirst({
                where: { orderId },
                take: 1,
                orderBy: { createdAt: "asc" },
            });
            if (!payment) {
                throw new Error("Payment not found for this order");
            }
            // Tính số tiền hoàn đúng (có trừ phần giảm giá voucher + điểm)
            const refundAmount = await calculateRefundAmount(tx, existing.orderItemId);
            await tx.refund.create({
                data: {
                    orderItemId: existing.orderItemId,
                    paymentId: payment.id,
                    returnId: existing.id,
                    amount: refundAmount,
                    reason: "",
                },
            });
        }
        if (status === "REJECTED") {
            const rejectedStatus = await tx.orderStatus.findUnique({
                where: { code: "RETURN_REJECTED" },
            });
            if (!rejectedStatus) {
                throw new Error("Order status RETURN_REJECTED not found");
            }
            await tx.order.update({
                where: { id: orderId },
                data: {
                    statusId: rejectedStatus.id,
                },
            });
        }
        return updatedReturn;
    });
};
const returnModel = { approveReturnByAdminId };
exports.default = returnModel;
