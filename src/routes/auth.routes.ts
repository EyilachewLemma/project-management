import { Router } from "express";

import { register } from "../controllers/auth/register.controller";
import { login } from "../controllers/auth/login.controller";
import { logout } from "../controllers/auth/logout.controller";
import { forgotPassword } from "../controllers/auth/forgot-password.controller";
import { resetPassword } from "../controllers/auth/reset-password.controller";

const router = Router();

router.post("/register", register);

router.post("/login", login);

router.post("/logout", logout);

router.post(
  "/forgot-password",
  forgotPassword
);

router.post(
  "/reset-password",
  resetPassword
);

export default router;