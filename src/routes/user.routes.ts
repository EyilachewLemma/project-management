import { Router } from "express";

import { authMiddleware } from "../middlewares/auth.middleware";

import { updateProfile } from "../controllers/auth/update-profile.controller";

const router = Router();

router.put("/profile", authMiddleware, updateProfile);

export default router;
