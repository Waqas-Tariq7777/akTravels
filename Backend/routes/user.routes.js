import { Router } from "express";
import {
  getUserProfile,
  updateUserProfile,
  updateUserAvatar,
  changeUserPassword,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isUser } from "../middlewares/isAdmin.middleware.js";
import { uploadPic } from "../middlewares/uploadImage.middleware.js";

const router = Router();

// All user profile routes are protected by JWT verification and user role validation
router.use(verifyJWT, isUser);

router.get("/profile", getUserProfile);
router.put("/profile", uploadPic.single("profilePic"), updateUserProfile);
router.patch("/avatar", uploadPic.single("profilePic"), updateUserAvatar);
router.put("/change-password", changeUserPassword);

export default router;
