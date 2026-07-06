import type {Request,Response,NextFunction,} from "express";
import { ApiError } from "../utils/ApiError";
import { jwtService } from "../services/jwt.service";
import {  authRepository,} from "../modules/auth/auth.repository";

export const authenticate =  async (req: Request,res: Response,next: NextFunction ) => {
    try {
      const authHeader = req.cookies?.accessToken || req.headers["authorization"];

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new ApiError(401,"Authentication required");
      }

      const token = authHeader.split(" ")[1];
      const payload = jwtService.verifyAccessToken(token!);

      const user = await authRepository.findUserById(payload.sub);

      if (!user) {
        throw new ApiError(401,"User not found");
      }

      if (user.deletedAt) {
        throw new ApiError(403,"Account disabled");
      }

      if (!user.emailVerified) {
        throw new ApiError(403,"Email not verified");
      }

      if (user.status !== "ACTIVE") {
        throw new ApiError(403,"Account inactive");
      }
     const permissions = user.role?.rolePermissions.map(rp => ({
      id: rp.permission.id,
      name: rp.permission.name,
      description: rp.permission.description,}) ) ?? [];
      // set authenticated user to request
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role:user.role ? {id: user.role?.id,name: user.role?.name}:null,
        permissions,
      };

      next();
    } catch (error) {
      next(
        new ApiError(401,"Invalid or expired token")
      );
    }
  };
export const requireOwner = (ownerId: string,currentUserId: string) => {
  if (ownerId !== currentUserId) {
    throw new ApiError(403,"Forbidden");
  }
};