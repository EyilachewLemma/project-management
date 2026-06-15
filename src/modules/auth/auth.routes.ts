import { Router } from "express";
import { catchAsync } from "../../utils/catchAsync";
import {authController,} from "./auth.controller";
import {forgotPasswordSchema, loginSchema, registerSchema,resetPasswordSchema,verifyEmailSchema} from "./auth.validation";
import  {validate,} from "../../middlewares/validation.middleware";
import { authenticate,} from "../../middlewares/auth.middleware";
const router = Router();

router.post("/register",authenticate, validate(registerSchema),catchAsync(authController.register).bind(authController) );
router.post("/verify-email", validate(verifyEmailSchema), catchAsync(authController.verifyEmail).bind(authController) );
router.post("/login",validate(loginSchema),catchAsync(authController.login.bind(authController)));
router.get("/me",authenticate,catchAsync(authController.me.bind(authController)));

router.post("/refresh",catchAsync(authController.refresh.bind(authController)));
router.post("/logout",authenticate, catchAsync(authController.logout.bind(authController)));
router.get("/sessions",authenticate,catchAsync(authController.sessions.bind(authController)));
router.delete("/sessions/:sessionId", authenticate, catchAsync(authController.revokeSession.bind(authController)));
router.post("/sessions/logout-all", authenticate, catchAsync(authController.logoutAllDevices.bind(authController)));
router.post("/forgot-password", validate(forgotPasswordSchema), catchAsync(authController.forgotPassword.bind(authController)))
router.post("/reset-password",validate(resetPasswordSchema), catchAsync(authController.resetPassword.bind(authController)));
export default router;