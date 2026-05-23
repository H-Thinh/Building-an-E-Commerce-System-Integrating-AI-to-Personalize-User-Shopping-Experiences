import { Request, Response } from "express";
import reviewModel from "../models/reviewModel";
import { reviewValidation, updateReviewValidation } from "../validation/reviewValidation";
import { CreateReviewType, UpdateReviewType } from "../types/ReviewType";
import { AuthenticatedRequest } from "../types/express";
import { getPaginationParams, buildPaginatedResponse } from "../utils/paginate";
import prisma from "../PrismaClient";

const getOrderItemForReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthenticatedRequest).user?.userId;
    const { orderItemId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập" });
    }

    if (!orderItemId) {
      return res.status(400).json({ message: "Thiếu orderItemId" });
    }

    // Kiểm tra orderItem có thuộc về user này không
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        id: Number(orderItemId),
        order: { userId: userId }
      },
      include: {
        variant: {
          include: {
            product: { select: { id: true, name_product: true } },
            color: { select: { name_color: true } },
            size: { select: { Symbol: true } }
          }
        },
        order: {
          select: { 
            id: true,
            status: { select: { code: true } }
          }
        },
        reviews: {
          select: { id: true }
        }
      }
    });

    if (!orderItem) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm trong đơn hàng" });
    }

    // Kiểm tra đơn hàng đã DELIVERED chưa
    if (orderItem.order.status.code !== "DELIVERED") {
      return res.status(400).json({ message: "Chỉ có thể đánh giá sản phẩm khi đơn hàng đã được giao" });
    }

    // Kiểm tra đã review chưa
    if (orderItem.reviews) {
      return res.status(400).json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
    }

    const reviewData = {
      orderItemId: orderItem.id,
      productId: orderItem.variant.product.id,
      productName: orderItem.variant.product.name_product,
      variantInfo: {
        color: orderItem.variant.color?.name_color,
        size: orderItem.variant.size?.Symbol,
        image: orderItem.variant.image_url
      },
      quantity: orderItem.quantity,
      price: orderItem.price
    };

    console.log('✅ Order item for review retrieved:', {
      orderItemId,
      productId: reviewData.productId,
      userId
    });

    return res.status(200).json({
      message: "Lấy thông tin sản phẩm thành công",
      data: reviewData
    });

  } catch (error) {
    console.error('❌ Get order item for review error:', error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const createReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthenticatedRequest).user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập" });
    }

    const { rating, comment, orderItemId, productId } = req.body || {};

    if (!rating || !orderItemId || !productId) {
      return res.status(400).json({ message: "Dữ liệu không đầy đủ" });
    }

    const files = req.files as Express.Multer.File[];
    let image_urls: string[] = [];
    
    if (files && files.length > 0) {
      image_urls = files.map((file) => file.path);
    }

    const reviewData: CreateReviewType = {
      userId,
      rating: parseInt(rating),
      comment,
      orderItemId: parseInt(orderItemId),
      productId: parseInt(productId),
      images: image_urls.length > 0 ? JSON.stringify(image_urls) : null,
    };

    const errors = reviewValidation(reviewData);
    if (Object.keys(errors).length > 0) {
      return res
        .status(400)
        .json({ message: "Dữ liệu không hợp lệ", errors });
    }

    const existingReview = await reviewModel.checkReview(
      userId,
      Number(orderItemId),
    );
    if (existingReview) {
      return res
        .status(400)
        .json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
    }

    const review = await reviewModel.createReview(reviewData);
    
    console.log('✅ Review created successfully:', {
      userId,
      orderItemId,
      productId,
      rating,
      hasImages: image_urls.length > 0
    });
    
    return res
      .status(201)
      .json({ message: "Tạo đánh giá thành công", data: review });
  } catch (error) {
    console.error('❌ Create review error:', error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const getAllReviews = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query);

    const { data, total } = await reviewModel.getAllReviews(skip, limit);

    return res.status(200).json({
      message: "Lấy danh sách đánh giá thành công",
      ...buildPaginatedResponse(data, total, page, limit),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const getReviewById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "ID đánh giá không hợp lệ" });
    }

    const review = await reviewModel.getReviewById(id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    return res
      .status(200)
      .json({ message: "Lấy thông tin đánh giá thành công", data: review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const getReviewsByProductId = async (req: Request, res: Response) => {
  try {
    const productId = parseInt(req.params.productId);

    if (!productId) {
      return res.status(400).json({ message: "ID sản phẩm không hợp lệ" });
    }

    const reviews = await reviewModel.getReviewsByProductId(productId);
    return res
      .status(200)
      .json({ message: "Lấy đánh giá sản phẩm thành công", data: reviews });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const getMyReviews = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthenticatedRequest).user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập" });
    }

    const reviews = await reviewModel.getReviewsByUserId(userId);
    return res
      .status(200)
      .json({ message: "Lấy đánh giá của bạn thành công", data: reviews });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const getPendingReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await reviewModel.getPendingReviews();
    return res
      .status(200)
      .json({ message: "Lấy đánh giá chờ duyệt thành công", data: reviews });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const updateReviewById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "ID đánh giá không hợp lệ" });
    }

    const existingReview = await reviewModel.getReviewById(id);
    if (!existingReview) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    const { rating, comment, is_approved, approved_by } = req.body || {};

    const updateData: UpdateReviewType = {};

    if (rating !== undefined) updateData.rating = parseInt(rating);
    if (comment !== undefined) updateData.comment = comment;
    if (is_approved !== undefined)
      updateData.is_approved = Boolean(is_approved);
    if (approved_by !== undefined)
      updateData.approved_by = parseInt(approved_by);

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
    }

    const errors = updateReviewValidation(updateData);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors });
    }

    const review = await reviewModel.updateReviewById(id, updateData);
    return res
      .status(200)
      .json({ message: "Cập nhật đánh giá thành công", data: review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const approveReview = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = (req as AuthenticatedRequest).user?.userId;

    if (!id) {
      return res.status(400).json({ message: "ID đánh giá không hợp lệ" });
    }

    if (!adminId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập" });
    }

    const existingReview = await reviewModel.getReviewById(id);
    if (!existingReview) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    const review = await reviewModel.updateReviewById(id, {
      is_approved: true,
      approved_by: adminId,
    });

    return res
      .status(200)
      .json({ message: "Duyệt đánh giá thành công", data: review });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const deleteReviewById = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "ID đánh giá không hợp lệ" });
    }

    const existingReview = await reviewModel.getReviewById(id);
    if (!existingReview) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    await reviewModel.deleteReviewById(id);
    return res.status(200).json({ message: "Xóa đánh giá thành công" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server" });
  }
};

const moderateReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, status } = req.body || {};

    if (!id || !adminId || !status) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const review = await reviewModel.moderateReview(
      Number(id),
      Number(adminId),
      status,
    );

    return res.status(200).json({
      message:
        review.status === "APPROVED"
          ? "Chấp nhận review này"
          : "Từ chối review này",
      data: review,
    });
  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
};

const replyToReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminId, content } = req.body || {};

    if (!id || !adminId || !content) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const review = await reviewModel.replyToReview(
      Number(id),
      Number(adminId),
      content,
    );

    return res.status(200).json({
      message: "Trả lời đánh giá thành công",
      data: review,
    });
  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      message: error.message || "Internal server error",
    });
  }
};

const reviewController = {
  getMyReviews,
  createReview,
  getOrderItemForReview,
  replyToReview,
  getAllReviews,
  getReviewById,
  approveReview,
  moderateReview,
  updateReviewById,
  deleteReviewById,
  getPendingReviews,
  getReviewsByProductId,
};

export default reviewController;
