import { Router } from "express";
import categoryController from "../../controllers/categoryController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import { uploadCoverCategory } from "../../middlewares/upload";

const router = Router();

router.get("/top-selling", categoryController.getTopSellingCategories);
router.get("/", verifyToken, checkPermission("category.view"), categoryController.getCategories);
router.get("/:categoryId", verifyToken, checkPermission("category.view"), categoryController.getCategoryById);

router.post(
  "/",
  verifyToken,
  checkPermission("category.create"),
  uploadCoverCategory.single("imageCategory"),
  categoryController.createCategory,
);

router.put(
  "/:categoryId",
  verifyToken,
  checkPermission("category.update"),
  uploadCoverCategory.single("imageCategory"),
  categoryController.updateCategoryById,
);

router.delete("/:categoryId", verifyToken, checkPermission("category.delete"), categoryController.deleteCategoryById);

export default router;
