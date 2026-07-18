import { Router } from "express";
import {
  forgotPasswordController,
  googleLoginController,
  resendOTPController,
  resetPasswordController,
  rotateRefreshTokenController,
  userLoginController,
  userLogoutController,
  userRegistrationController,
  verifyEmailController,
  // verifyOTPController,
} from "../controllers/auth.controller.js";
import { verifyAuth } from "../middleware/verifyAuth.js";

const router = Router();

router.post("/register", userRegistrationController);
router.post("/login", userLoginController);
router.post("/google-login", googleLoginController);
router.post("/verify-email", verifyEmailController);
router.post("/refresh-token", rotateRefreshTokenController);

router.post("/logout", verifyAuth, userLogoutController);
router.post("/resend-otp", resendOTPController);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password", resetPasswordController);
// router.post("/verify-otp", verifyOTPController);

export default router;
