import { prisma } from "../../config/prisma";
import { auditRepository,} from "./audit.repository";

export class AuditService {
  async log(data: Parameters<typeof prisma.auditLog.create>[0]["data"]) {
    try {
      await auditRepository.create(data );
    } catch (error) {
      console.error("Audit Log Error:", error);
    }
  }
  async getLogs(query: any) {
    return auditRepository.getLogs(query);
  }
}

export const auditService =  new AuditService();