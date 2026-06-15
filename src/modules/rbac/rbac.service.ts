import { ApiError } from "../../utils/ApiError";
import { rbacRepository } from "./rbac.repository";
import type { RoleDto } from "./rbac.validation";

export class RbacService {
    
  async createRole(dto: RoleDto) {
    try{
    const role = await rbacRepository.createRole(dto);
    return role;
    }
  catch(error){
    throw new ApiError(500,"Error creating role");
  }
  }

  async getRoles() {
    try{
    const roles = await rbacRepository.getRoles();
    return roles;
    }
  catch(error){
    throw new ApiError(500,"Error getting roles");
  }

}
async getRolePermissions(roleId:string){
  try{
    const rolePermissions = await rbacRepository.getRolePermissions(roleId);
    return {
        success: true,
        data: rolePermissions,
    };
    }
  catch(error){
    throw new ApiError(500,"Error getting role permissions");
  }


}
async getPermissions() {
      try{
    const permissions = await rbacRepository.getPermissions();
    return {
        success: true,
        data: permissions,
    };
    }
  catch(error){
    throw new ApiError(500,"Error getting permissions");
  }

}
}
export const rbacService = new RbacService();