import express from "express";
const router = express.Router();
import { getAllUsers, register, updateProfile } from "./user.controller";
import { authenticate } from "../../middlewares/auth.middleware";
router.get("/",authenticate, getAllUsers);
router.post("/", register);
router.put("/:id", authenticate, updateProfile);

export default router;
