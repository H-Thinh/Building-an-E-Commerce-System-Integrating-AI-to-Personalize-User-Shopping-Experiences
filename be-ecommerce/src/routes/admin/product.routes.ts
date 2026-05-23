import { Router } from "express";

import productController from "../../controllers/productController";

import verifyToken from "../../middlewares/verifyToken";
import { uploadProductCovers, uploadVarianttCover } from "../../middlewares/upload";
import { checkPermission } from "../../middlewares/checkPermission";

const router = Router();

router.get("/search", verifyToken, productController.searchProduct);
router.get("/", verifyToken, checkPermission("product.view"), productController.getAllProducts);
router.get("/:productId", verifyToken, checkPermission("product.view"), productController.getProductById);

router.post(
  "/",
  verifyToken,
  checkPermission("product.create"),
  uploadProductCovers.array("productCover"),
  productController.createProduct,
);

router.put(
  "/:productId",
  verifyToken,
  checkPermission("product.update"),
  uploadProductCovers.array("productCover"),
  productController.updateProductById,
);

router.delete("/:id", verifyToken, checkPermission("product.delete"), productController.deleteProductById);

router.get("/:productId/variants", verifyToken, checkPermission("product.view"), productController.getProductVariants);

router.post(
  "/:productId/variants",
  verifyToken,
  checkPermission("product.variant.create"),
  uploadVarianttCover.single("variantCover"),
  productController.createProductVariant,
);

router.put(
  "/:productId/variants/:id",
  verifyToken,
  checkPermission("product.variant.update"),
  uploadVarianttCover.single("variantCover"),
  productController.updateProductVariantById,
);

router.delete(
  "/:productId/variants/:id",
  verifyToken,
  checkPermission("product.variant.delete"),
  productController.deleteProductVariantById,
);

export default router;
