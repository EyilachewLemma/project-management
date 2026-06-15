import { auditService } from "./audit.service";
import type { Request, Response } from "express";

export class AuditController {
   async getAditLogs(req: Request, res: Response){
    const logs = await auditService.getLogs(req.query);
    return res.status(200).json({
      success: true,
      data: logs,
    });


   }
}
export const auditController = new AuditController();