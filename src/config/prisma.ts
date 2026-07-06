import "dotenv/config";
import { PrismaClient,Prisma } from "../generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});
declare global {
  var prisma: PrismaClient<{ adapter: PrismaNeon; omit: { user: { password: true } } }> | undefined;
}
const omitConfig = {user: {  password: true,  },} satisfies Prisma.GlobalOmitConfig;
export const prisma: PrismaClient<{ adapter: PrismaNeon; omit: { user: { password: true } } }> = global.prisma || new PrismaClient({ adapter,omit:omitConfig });
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}


