import { Request, Response } from "express";
import productModel from "../models/productModel";
import ProductType, {
  ProductVariantType,
  SortType,
} from "../types/ProductType";
import slugify from "slugify";
import { AuthenticatedRequest } from "../types/express";
import { getPaginationParams, buildPaginatedResponse } from "../utils/paginate";

const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, categoryId, saleId, season } =
      req.body || {};

    const slug = slugify(name, { lower: true, strict: true });

    const files = req.files as Express.Multer.File[];

    const image_urls = files.map((file) => file.path);

    const product = await productModel.createProduct({
      season: season,
      name_product: name,
      description,
      image_url: JSON.stringify(image_urls),
      price,
      categoryId: Number(categoryId),
      saleId: Number(saleId),
      slug,
    });

    res.status(201).json({ message: "Tạo dữ liệu thành công", data: product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getAllProducts = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query);
    const search = req.query.search as string | undefined;

    const { data, total } = await productModel.getAllProducts(
      search,
      skip,
      limit,
    );

    return res.status(200).json({
      type: "success",
      message: "Lấy dữ liệu thành công",
      ...buildPaginatedResponse(data, total, page, limit),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi server", type: "error" });
  }
};

const getFeaturedProducts = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query);
    const { minPrice, maxPrice, color, size, sort } = req.query;

    const filters = {
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      color: color ? Number(color) : undefined,
      size: size ? Number(size) : undefined,
    };

    const { data, total } = await productModel.getFeaturedProducts(
      skip,
      limit,
      filters,
      sort as SortType,
    );

    res.status(200).json({
      message: "Lấy các sản phẩm nỗi bật thành công",
      type: "success",
      ...buildPaginatedResponse(data, total, page, limit),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const slug = req.params.slug;

    const product = await productModel.getProductBySlug(slug);

    if (!product) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    res.status(200).json({
      message: "Lấy chi tiết sản phẩm thành công",
      data: product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getSaleProducts = async (req: Request, res: Response) => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query);

    const { minPrice, maxPrice, color, size, sort } = req.query;

    const filters = {
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      color: color ? Number(color) : undefined,
      size: size ? Number(size) : undefined,
    };
    const { data, total } = await productModel.getSaleProducts(
      skip,
      limit,
      filters,
      sort as SortType,
    );

    if (!data) {
      return res.status(404).json({ message: "không có sản phẩm" });
    }

    res.status(200).json({
      message: "Lấy các sản phẩm đang sale thành công",
      type: "success",
      ...buildPaginatedResponse(data, total, page, limit),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getProductById = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const product = await productModel.getProductById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    res.status(200).json({ message: "Lấy dữ liệu thành công", data: product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const updateProductById = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    const { name, description, price, categoryId, saleId, season } =
      req.body || {};

    const files = req.files as Express.Multer.File[];

    const image_urls = files.map((file) => file.path);

    const dataUpdate: Partial<ProductType> = {};

    if (name !== undefined) dataUpdate.name_product = name;
    if (description !== undefined) dataUpdate.description = description;
    if (price !== undefined) dataUpdate.price = price;
    if (categoryId !== undefined) dataUpdate.categoryId = Number(categoryId);
    if (saleId !== undefined) dataUpdate.saleId = Number(saleId);
    if (season !== undefined) dataUpdate.season = season;
    if (image_urls.length !== 0)
      dataUpdate.image_url = JSON.stringify(image_urls);

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
    }

    const product = await productModel.updateProductById(productId, dataUpdate);

    res
      .status(200)
      .json({ message: "Cập nhật product thành công", data: product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const deleteProductById = async (req: Request, res: Response) => {
  try {
    // Route là /:id nên dùng req.params.id
    const productId = Number(req.params.id || req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    await productModel.deleteProductById(productId);

    res.status(200).json({ message: "Xóa thành công", type: "success" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const createProductVariant = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    const file = req.file;

    const image = file ? file.path : "";

    const { colorId, sizeId, stock } = req.body || {};

    const variant = await productModel.createProductVariant({
      productId,
      colorId: Number(colorId),
      sizeId: Number(sizeId),
      stock: Number(stock),
      image_url: image,
    });

    res.status(201).json({ message: "Tạo dữ liệu thành công", data: variant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getProductVariants = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    const variants = await productModel.getProductVariants(productId);

    res.status(200).json({ message: "Lấy dữ liệu thành công", data: variants });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const updateProductVariantById = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    // Route dùng /:id (không phải /:variantId)
    const variantId = Number(req.params.id || req.params.variantId);

    const variantExist = await productModel.getProductVariantsById(variantId);

    if (!variantExist) {
      return res.status(404).json({ message: "Biến thể không tồn tại" });
    }

    const { colorId, sizeId, stock } = req.body || {};

    const file = req.file;

    const dataUpdate: Partial<ProductVariantType> = {};

    if (colorId !== undefined && Number(colorId) !== 0) dataUpdate.colorId = Number(colorId);
    if (sizeId !== undefined && Number(sizeId) !== 0) dataUpdate.sizeId = Number(sizeId);
    // Fix: cho phép stock = 0 (hết hàng)
    if (stock !== undefined) dataUpdate.stock = Number(stock);
    // Fix: chỉ update image khi có file upload thật
    if (file) dataUpdate.image_url = file.path;

    if (Object.keys(dataUpdate).length === 0) {
      return res.status(400).json({ message: "Không có dữ liệu để cập nhật" });
    }

    const variant = await productModel.updateProductVariantById(
      variantId,
      dataUpdate,
    );

    res.status(200).json({ message: "Cập nhật variant thành công", data: variant });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const deleteProductVariantById = async (req: Request, res: Response) => {
  try {
    const productId = Number(req.params.productId);

    const productExist = await productModel.getProductById(productId);

    if (!productExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    const variantId = Number(req.params.variantId);

    const variantExist = await productModel.getProductVariantsById(variantId);

    if (!variantExist) {
      return res.status(404).json({ message: "Product này không tồn tại" });
    }

    await productModel.deleteProductVariantById(variantId);

    const remainingVariants = await productModel.getProductVariants(productId);

    res
      .status(200)
      .json({ message: "Xóa thành công", data: remainingVariants });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const createProductView = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthenticatedRequest).user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Bạn chưa đăng nhập",
        type: "error",
      });
    }

    const productId = Number(req.params.productId);

    if (!productId || isNaN(productId)) {
      return res.status(400).json({
        message: "productId không hợp lệ",
        type: "error",
      });
    }

    // Track view in Redis (non-blocking)
    const { ProductViewService } = await import("../services/redis/productView.service");
    ProductViewService.trackView(userId, productId).catch((err) =>
      console.error("Failed to track view:", err),
    );

    // Get current stats
    const stats = await ProductViewService.getProductViewStats(productId);

    return res.status(200).json({
      message: "Đã ghi nhận lượt xem",
      data: stats,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Lỗi server",
    });
  }
};;

const searchProduct = async (req: Request, res: Response) => {
  try {
    const keyword = req.query.keyword as string;

    if (!keyword || keyword.trim() === "") {
      return res.status(400).json({
        message: "Thiếu từ khóa tìm kiếm",
      });
    }

    const products = await productModel.searchProduct(keyword);

    return res.status(200).json({
      message: "Tìm kiếm thành công",
      data: products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Lỗi server",
    });
  }
};

const productController = {
  searchProduct,
  createProduct,
  getAllProducts,
  getProductById,
  getSaleProducts,
  getProductBySlug,
  createProductView,
  updateProductById,
  deleteProductById,
  getProductVariants,
  getFeaturedProducts,
  createProductVariant,
  updateProductVariantById,
  deleteProductVariantById,
};

export default productController;
