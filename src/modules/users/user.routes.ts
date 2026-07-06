import express from "express";
import { userController } from "./user.controller";
const router = express.Router();

import { authenticate } from "../../middlewares/auth.middleware";
router.get("/staffs",authenticate, userController.getAllStaffs);
router.get("/clients",authenticate, userController.getAllClients);
router.post("/", userController.register);
router.put("/:id", authenticate, userController.updateProfile);

export default router;
