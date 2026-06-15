import { prisma } from "../../config/prisma";

export class AuditRepository {

  async create(data: Parameters<typeof prisma.auditLog.create>[0]["data"]) {
    return prisma.auditLog.create({ data });
  }
  async getLogs(query: any) {
    return prisma.auditLog.findMany(query);
  }
}

export const auditRepository =
  new AuditRepository();