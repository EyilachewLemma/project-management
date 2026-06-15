import { prisma } from "../../config/prisma";
import type { RoleDto } from "./rbac.validation";
export class RbacRepository {
async createRole(dto:RoleDto){
    return  prisma.role.create({
            data:{
                name:dto.name,
                description:dto.description ?? null,
                isSystem:dto.isSystem ?? false,
                workspaceId:dto.workspaceId ?? null,
            }
        })
       
      
    }
 async getRoles(){
      return prisma.role.findMany()
            
    }
async getRolePermissions(roleId:string){
    return prisma.role.findUnique({
        where:{
            id:roleId
        },
        include:{
            rolePermissions:{
                include:{
                    permission:true
                }
            }
        }
    })
}
async getPermissions(){
    return prisma.permission.findMany()
}
}
export const rbacRepository = new RbacRepository();