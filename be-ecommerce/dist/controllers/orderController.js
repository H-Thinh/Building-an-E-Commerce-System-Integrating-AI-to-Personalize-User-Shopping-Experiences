"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const orderValidation_1 = require("../validation/orderValidation");
const orderModel_1 = __importDefault(require("../models/orderModel"));
const productModel_1 = __importDefault(require("../models/productModel"));
const orderStatusModel_1 = __importDefault(require("../models/orderStatusModel"));
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
const order_producer_1 = require("../services/rabbitmq/order/order.producer");
const paginate_1 = require("../utils/paginate");
const parseDateRange_1 = require("../utils/parseDateRange");
const createOrder = async (req, res) => {
    try {
        const userId = req.user?.userId;
        console.log(req.user);
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        // Kiểm tra email đã xác thực chưa
        const user = await PrismaClient_1.default.user.findUnique({
            where: { id: userId },
            select: { is_verifyEmail: true, email: true, name: true },
        });
        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng" });
        }
        if (!user.is_verifyEmail) {
            // Admin bypass kiểm tra xác thực email khi tạo đơn hộ khách
            const isAdmin = req.user?.isAdmin;
            if (!isAdmin) {
                return res.status(403).json({
                    message: "Vui lòng xác thực email trước khi đặt hàng",
                    type: "email_not_verified",
                });
            }
        }
        const { voucherId, totalPrice, shippingFee, 
        // Client gửi: address, email, name, phone, note
        // Admin gửi: receiver_address, receiver_email, receiver_name, receiver_phone, receiver_note
        address, receiver_address, email, receiver_email, name, receiver_name, note, receiver_note, phone, receiver_phone, usedPoints, earnedPoints, paymentMethod, item, pointDiscount, } = req.body || {};
        // Ưu tiên receiver_* (admin), fallback về field ngắn (client)
        const finalName = receiver_name ?? name;
        const finalEmail = receiver_email ?? email;
        const finalPhone = receiver_phone ?? phone;
        const finalAddress = receiver_address ?? address;
        const finalNote = receiver_note ?? note;
        if (!item || !Array.isArray(item) || item.length === 0) {
            return res
                .status(400)
                .json({ message: "Vui lòng thêm sản phẩm vào đơn hàng" });
        }
        const formattedItems = [];
        for (let i = 0; i < item.length; i++) {
            const orderItem = item[i];
            const variantId = parseInt(orderItem.variantId.toString());
            const price = parseFloat(orderItem.price.toString());
            const quantity = parseInt(orderItem.quantity.toString());
            if (!variantId || isNaN(variantId)) {
                return res.status(400).json({
                    message: `Sản phẩm ${i + 1}: variantId không hợp lệ`,
                });
            }
            if (!price || isNaN(price) || price <= 0) {
                return res.status(400).json({
                    message: `Sản phẩm ${i + 1}: price không hợp lệ`,
                });
            }
            if (!quantity || isNaN(quantity) || quantity <= 0) {
                return res.status(400).json({
                    message: `Sản phẩm ${i + 1}: quantity không hợp lệ`,
                });
            }
            const variant = await productModel_1.default.getProductVariantsById(variantId);
            if (!variant) {
                return res.status(400).json({
                    message: `Sản phẩm ${i + 1}: Không tìm thấy variant ${variantId}`,
                });
            }
            if (variant.stock < quantity) {
                return res.status(400).json({
                    message: `Sản phẩm ${i + 1}: Không đủ hàng trong kho`,
                });
            }
            formattedItems.push({
                variantId,
                price,
                quantity,
            });
        }
        const orderStatus = await orderStatusModel_1.default.getOrderStatusByCode("PENDING");
        if (!orderStatus) {
            return res
                .status(400)
                .json({ message: "Lỗi không tìm thấy trạng thái đơn hàng" });
        }
        const orderData = {
            receiver_address: finalAddress,
            receiver_email: finalEmail,
            receiver_phone: finalPhone,
            receiver_name: finalName,
            receiver_note: finalNote,
            userId,
            voucherId: voucherId ? parseInt(voucherId) : undefined,
            statusId: orderStatus.id,
            total_price: parseFloat(totalPrice),
            shipping_fee: shippingFee ? parseFloat(shippingFee) : 0,
            used_points: usedPoints ? parseInt(usedPoints) : 0,
            earned_points: earnedPoints ? parseInt(earnedPoints) : 0,
            payment_method: parseInt(paymentMethod),
            item: formattedItems,
            point_discount_amount: pointDiscount ? parseFloat(pointDiscount) : 0,
        };
        const errors = (0, orderValidation_1.orderValidation)(orderData);
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors });
        }
        const order = await orderModel_1.default.createOrder(orderData);
        // Tự động tạo payment record cho đơn COD
        // (VNPAY sẽ tạo payment khi khách bấm thanh toán)
        const paymentMethodRecord = await PrismaClient_1.default.paymentMethod.findUnique({
            where: { id: parseInt(paymentMethod) },
        });
        if (paymentMethodRecord?.code === "COD") {
            await PrismaClient_1.default.payment.create({
                data: {
                    orderId: order.id,
                    amount: order.total_price,
                    status: "pending",
                    payment_method: parseInt(paymentMethod),
                },
            });
            console.log(`✅ COD payment record created for order #${order.id}`);
        }
        (0, order_producer_1.publishOrderConfirmationEmail)({
            to: order.receiver_email,
            receiverName: order.receiver_name,
            orderId: order.id,
            totalPrice: Number(order.total_price),
            shippingFee: Number(order.shipping_fee),
            paymentMethod: order.paymentMethod.name,
            receiverAddress: order.receiver_address,
            items: order.items.map((item) => ({
                name: item.variant.product.name_product,
                quantity: item.quantity,
                price: Number(item.price),
            })),
        });
        return res.status(201).json({
            message: "Tạo đơn hàng thành công",
            totalPrice: order.total_price,
            orderId: order.id,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const getAllOrders = async (req, res) => {
    try {
        const { page, limit, skip } = (0, paginate_1.getPaginationParams)(req.query);
        const search = req.query.search;
        const { data, total } = await orderModel_1.default.getAllOrders(search, skip, limit);
        return res.status(200).json({
            message: "Lấy danh sách đơn hàng thành công",
            ...(0, paginate_1.buildPaginatedResponse)(data, total, page, limit),
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const getOrderById = async (req, res) => {
    try {
        const id = parseInt(req.params.orderId);
        if (!id) {
            return res.status(400).json({ message: "ID đơn hàng không hợp lệ" });
        }
        const order = await orderModel_1.default.getOrderById(id);
        if (!order) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }
        return res
            .status(200)
            .json({ message: "Lấy thông tin đơn hàng thành công", data: order });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Vui lòng đăng nhập" });
        }
        const orders = await orderModel_1.default.getOrdersByUserId(userId);
        return res
            .status(200)
            .json({ message: "Lấy danh sách đơn hàng thành công", data: orders });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const updateOrderById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (!id) {
            return res.status(400).json({ message: "ID đơn hàng không hợp lệ" });
        }
        const existingOrder = await orderModel_1.default.getOrderById(id);
        if (!existingOrder) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }
        const { voucherId, provinceId, statusId, total_price, shipping_fee, used_points, earned_points, payment_method, shipping_address, } = req.body || {};
        const updateData = {};
        if (voucherId !== undefined)
            updateData.voucherId = parseInt(voucherId);
        if (provinceId !== undefined)
            updateData.provinceId = parseInt(provinceId);
        if (statusId !== undefined)
            updateData.statusId = parseInt(statusId);
        if (total_price !== undefined)
            updateData.total_price = parseFloat(total_price);
        if (shipping_fee !== undefined)
            updateData.shipping_fee = parseFloat(shipping_fee);
        if (used_points !== undefined)
            updateData.used_points = parseInt(used_points);
        if (earned_points !== undefined)
            updateData.earned_points = parseInt(earned_points);
        if (payment_method !== undefined)
            updateData.payment_method = parseInt(payment_method);
        if (shipping_address !== undefined)
            updateData.shipping_address = shipping_address;
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
        }
        const order = await orderModel_1.default.updateOrderById(id, updateData);
        return res
            .status(200)
            .json({ message: "Cập nhật đơn hàng thành công", data: order });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const deleteOrderById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (!id) {
            return res.status(400).json({ message: "ID đơn hàng không hợp lệ" });
        }
        const existingOrder = await orderModel_1.default.getOrderById(id);
        if (!existingOrder) {
            return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
        }
        await orderModel_1.default.deleteOrderById(id);
        return res.status(200).json({ message: "Xóa đơn hàng thành công" });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Lỗi server" });
    }
};
const cancelOrderByAdmin = async (req, res) => {
    try {
        const user = req.user;
        if (!user || !user.isAdmin) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập hoặc không có quyền admin",
                type: "error",
            });
        }
        const { orderId, reason } = req.body;
        if (!orderId || isNaN(Number(orderId))) {
            return res.status(400).json({
                message: "orderId không hợp lệ",
                type: "error",
            });
        }
        const cancelOrder = await orderModel_1.default.cancelOrderByAdmin(Number(orderId), reason);
        if (cancelOrder) {
            return res
                .status(200)
                .json({ message: "Đã hủy đơn hàng thành công", type: "success" });
        }
        return res.status(404).json({ message: "Lỗi không hủy đơn hàng được" });
    }
    catch (error) {
        console.error(error);
        if (error.message === "Order not found") {
            return res.status(404).json({
                message: "Không tìm thấy đơn hàng",
                type: "error",
            });
        }
        if (error.message === "Order is not eligible for cancel") {
            return res.status(400).json({
                message: "Đơn hàng không thể hủy",
                type: "error",
            });
        }
        return res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const cancelOrderByUserId = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập",
                type: "error",
            });
        }
        const { orderId } = req.params;
        const { reason } = req.body;
        if (!orderId || isNaN(Number(orderId))) {
            return res.status(400).json({
                message: "orderId không hợp lệ",
                type: "error",
            });
        }
        const cancelOrder = await orderModel_1.default.cancelOrderByUserId(Number(orderId), userId, reason);
        if (cancelOrder) {
            return res
                .status(200)
                .json({ message: "Đã hủy đơn hàng thành công", type: "success" });
        }
        return res.status(404).json({ message: "Lỗi không hủy đơn hàng được" });
    }
    catch (error) {
        console.error(error);
        if (error.message === "Order not found") {
            return res.status(404).json({
                message: "Không tìm thấy đơn hàng",
                type: "error",
            });
        }
        if (error.message === "Order is not eligible for cancel") {
            return res.status(400).json({
                message: "Đơn hàng không thể hủy",
                type: "error",
            });
        }
        return res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const returnOrderByUserId = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập",
                type: "error",
            });
        }
        const { orderItemId } = req.params;
        const { reason } = req.body || {};
        const files = req.files;
        const image_urls = files.map((file) => file.path);
        if (!orderItemId || isNaN(Number(orderItemId))) {
            return res.status(400).json({
                message: "orderId không hợp lệ",
                type: "error",
            });
        }
        const updatedOrder = await orderModel_1.default.returnOrderByUserId(Number(orderItemId), userId, reason, JSON.stringify(image_urls));
        return res.status(201).json({
            message: "Đã gửi yêu cầu trả đơn hàng thành công",
            type: "success",
            data: updatedOrder,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const updateOrderStatusById = async (req, res) => {
    try {
        const { orderId } = req.params;
        if (!orderId || isNaN(Number(orderId))) {
            return res.status(400).json({ message: "Invalid orderId" });
        }
        const updatedOrder = await orderModel_1.default.updateOrderStatusById(Number(orderId));
        if (updatedOrder.receiver_email) {
            (0, order_producer_1.publishOrderStatusUpdateEmail)({
                to: updatedOrder.receiver_email,
                receiverName: updatedOrder.receiver_name,
                orderId: updatedOrder.id,
                statusName: updatedOrder.status.name,
                statusHex: updatedOrder.status.hex,
            });
        }
        return res.status(200).json({
            message: "Đã cập nhật trạng thái đơn hàng",
            data: updatedOrder,
        });
    }
    catch (error) {
        console.log("❌ Update order status error:", error);
        if (error.message === "Order not found") {
            return res.status(404).json({
                message: "Không tìm thấy đơn hàng",
                type: "error",
            });
        }
        if (error.message === "Cannot update final status") {
            return res.status(400).json({
                message: "Không thể cập nhật trạng thái đã hoàn thành",
                type: "error",
            });
        }
        if (error.message === "No next status found") {
            return res.status(400).json({
                message: "Không tìm thấy trạng thái tiếp theo",
                type: "error",
            });
        }
        if (error.message === "Payment information not found for VNPAY order") {
            return res.status(400).json({
                message: "Không tìm thấy thông tin thanh toán cho đơn hàng VNPAY",
                type: "error",
            });
        }
        if (error.message === "Cannot update order status: VNPAY payment not completed yet") {
            return res.status(400).json({
                message: "Không thể cập nhật trạng thái: Khách hàng chưa thanh toán VNPAY",
                type: "error",
            });
        }
        return res.status(500).json({
            message: error.message || "Internal Server Error",
        });
    }
};
const confirmOrderReceived = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập",
                type: "error",
            });
        }
        const { orderId } = req.params;
        if (!orderId || isNaN(Number(orderId))) {
            return res.status(400).json({ message: "Invalid orderId" });
        }
        const OrderReceived = await orderModel_1.default.confirmOrderReceived(Number(orderId), userId);
        return res.status(200).json({
            message: "Nhận hàng thành công",
            data: OrderReceived,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message || "Internal Server Error",
        });
    }
};
const getTotalOrders = async (req, res) => {
    try {
        const { start, end } = (0, parseDateRange_1.parseDateRange)(req.query);
        const orders = await orderModel_1.default.getTotalOrders(start, end);
        res.json({
            message: "Lấy số lượng đơn hàng thành công",
            data: orders,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi server" });
    }
};
const getTotalSoldProducts = async (req, res) => {
    try {
        const { start, end } = (0, parseDateRange_1.parseDateRange)(req.query);
        const totalProductsSold = await orderModel_1.default.getTotalSoldProducts(start, end);
        return res.status(200).json({
            message: "Lấy tổng sản phẩm đã bán thành công",
            data: totalProductsSold,
            type: "success",
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const confirmCodPaymentAndDelivery = async (req, res) => {
    try {
        const user = req.user;
        if (!user || !user.isAdmin) {
            return res.status(401).json({
                message: "Bạn chưa đăng nhập hoặc không có quyền admin",
                type: "error",
            });
        }
        const { orderId } = req.params;
        if (!orderId || isNaN(Number(orderId))) {
            return res.status(400).json({
                message: "orderId không hợp lệ",
                type: "error",
            });
        }
        const updatedOrder = await orderModel_1.default.confirmCodPaymentAndDelivery(Number(orderId), user.userId);
        return res.status(200).json({
            message: "Đã xác nhận thanh toán COD và hoàn thành đơn hàng",
            type: "success",
            data: updatedOrder,
        });
    }
    catch (error) {
        console.error("❌ Confirm COD payment error:", error);
        if (error.message === "Order not found") {
            return res.status(404).json({
                message: "Không tìm thấy đơn hàng",
                type: "error",
            });
        }
        if (error.message === "This function is only for COD orders") {
            return res.status(400).json({
                message: "Chức năng này chỉ dành cho đơn hàng COD",
                type: "error",
            });
        }
        if (error.message === "Order must be in SHIPPING status") {
            return res.status(400).json({
                message: "Khách hàng chưa xác nhận đã nhận hàng",
                type: "error",
            });
        }
        if (error.message === "Payment already confirmed") {
            return res.status(400).json({
                message: "Thanh toán đã được xác nhận trước đó",
                type: "error",
            });
        }
        return res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const getLatestPendingOrders = async (req, res) => {
    try {
        const orders = await orderModel_1.default.getLatestPendingOrders();
        res.status(200).json({
            data: orders,
            message: "Lấy danh sách đơn hàng thành công",
            type: "success",
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Lỗi server",
            type: "error",
        });
    }
};
const orderController = {
    getMyOrders,
    createOrder,
    getAllOrders,
    getOrderById,
    getTotalOrders,
    updateOrderById,
    deleteOrderById,
    cancelOrderByAdmin,
    cancelOrderByUserId,
    returnOrderByUserId,
    confirmOrderReceived,
    confirmCodPaymentAndDelivery,
    getTotalSoldProducts,
    updateOrderStatusById,
    getLatestPendingOrders,
};
exports.default = orderController;
