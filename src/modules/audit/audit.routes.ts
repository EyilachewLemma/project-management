import {Router} from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { auditController } from "./audit.controller";
const router = Router();

router.get("/",authenticate,auditController.getAditLogs.bind(auditController));


export default router;