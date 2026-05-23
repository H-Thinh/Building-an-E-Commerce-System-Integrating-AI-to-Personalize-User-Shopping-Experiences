import { Router } from "express";

import verifyToken from "../../middlewares/verifyToken";
import { uploadAvatarAccount } from "../../middlewares/upload";

import accountController from "../../controllers/accountController";

const router = Router();

router.put(
  "/",
  verifyToken,
  uploadAvatarAccount.single("avatarAccount"),
  accountController.updateUserById,
);

router.get("/", verifyToken, accountController.getUserById);

export default router;
