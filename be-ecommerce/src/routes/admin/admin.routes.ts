import { Router } from "express";
import adminController from "../../controllers/adminController";
import verifyToken from "../../middlewares/verifyToken";
import { checkPermission } from "../../middlewares/checkPermission";
import {
  uploadAvatarAccount,
  uploadAvatarUser,
} from "../../middlewares/upload";

const router = Router();

// ── Nhân viên (employee) ──────────────────────────────────────
router.get(
  "/",
  verifyToken,
  checkPermission("employee.view"),
  adminController.getAccounts,
);

router.post(
  "/",
  verifyToken,
  checkPermission("employee.create"),
  adminController.createAccount,
);

router.put(
  "/:id",
  verifyToken,
  checkPermission("employee.update"),
  uploadAvatarAccount.single("avatarAccount"),
  adminController.updateAccountById,
);

router.delete(
  "/:id",
  verifyToken,
  checkPermission("employee.delete"),
  adminController.deleteAccountById,
);

router.patch(
  "/:id/active",
  verifyToken,
  checkPermission("employee.toggle_active"),
  adminController.toggleAccountActive,
);

// ── Khách hàng (customer) ─────────────────────────────────────
router.get(
  "/users/search",
  verifyToken,
  checkPermission("customer.view"),
  adminController.searchUser,
);
router.get(
  "/users/count",
  verifyToken,
  checkPermission("customer.view"),
  adminController.getTotalUsers,
);
router.get(
  "/users/",
  verifyToken,
  checkPermission("customer.view"),
  adminController.getAllUsers,
);
router.get(
  "/users/:id",
  verifyToken,
  checkPermission("customer.view"),
  adminController.getUserById,
);

router.post(
  "/users/",
  verifyToken,
  checkPermission("employee.create"),
  uploadAvatarUser.single("avatarUser"),
  adminController.createUser,
);

router.put(
  "/users/:id",
  verifyToken,
  checkPermission("customer.update"),
  uploadAvatarUser.single("avatarUser"),
  adminController.updateUserById,
);

router.patch(
  "/users/:id/active",
  verifyToken,
  checkPermission("customer.toggle_active"),
  adminController.toggleUserActive,
);

router.delete(
  "/users/:id",
  verifyToken,
  checkPermission("customer.delete"),
  adminController.deleteUserById,
);

export default router;
