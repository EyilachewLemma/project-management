import type {Request,Response} from "express";
import { rbacService } from "./rbac.service";
export class RbacRepository {
 async createRole(req:Request,res:Response){
      const role = await rbacService.createRole(req.body);
      res.status(201).json({
        success: true,
        data: role,
      });
    
    }
 async getRoles(req:Request,res:Response){
      const roles = await rbacService.getRoles();
      res.status(200).json({
        success: true,
        data: roles,
      });
    
    }
    async getRolePermissions(req:Request,res:Response){
      const roleId = req.params.roleId;
      const rolePermissions = await rbacService.getRolePermissions(roleId as string);
      res.status(200).json(rolePermissions);
    }
    async getPermissions(req:Request,res:Response){
      const permissions = await rbacService.getPermissions();
      res.status(200).json(permissions);
    
  }
}
export const rbacController = new RbacRepository();