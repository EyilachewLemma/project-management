import type { Request, Response } from "express";
import { prisma } from "../../config/prisma";
import { comparePassword, hashPassword } from "../../utils/bcrypt";
 import { jwtService } from "../../services/jwt.service";
 import crypto from "crypto";
import {authService,} from "./auth.service";
import { ApiError } from "../../utils/ApiError";
import { authRepository } from "./auth.repository";

export class AuthController {
  async register(req: Request,res: Response ) {
    const result = await authService.register(req.body );

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      data: {
        userId: result.user.id,
        verificationToken: result.verificationToken,
      },
    });
  }
  async verifyEmail(req: Request,res: Response) {
  await authService.verifyEmail(req.body);

  return res.status(200).json({success: true,message:"Email verified successfully", });
   }
  async login(req: Request,res: Response) {
    const metadata: { ipAddress?: string; userAgent?: string } = {};

    if (req.ip) {
      metadata.ipAddress = req.ip;
    }

    const userAgent = req.headers["user-agent"];
    if (typeof userAgent === "string") {
      metadata.userAgent = userAgent;
    }

    const result = await authService.login(req.body, metadata);

  res.cookie("refreshToken",result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    }
  );

  return res.json({
    success: true,
    accessToken: result.accessToken,
    user: result.user,
  });
}
async me(req: Request,res: Response) {
  return res.json({
    success: true,
    data: req.user,
  });
}
async refresh(req: Request,res: Response) {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
  throw new ApiError(401,"Refresh token missing");
}
const result = await authService.refresh(refreshToken);
res.cookie("refreshToken",result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
);
return res.json({
  success: true,
  accessToken:
    result.accessToken,
});
}
async logout(req: Request,res: Response) {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
  await authService.logout(refreshToken);
}
  res.clearCookie("token");
  res.clearCookie("refreshToken");
  return res.json({
    message: "Logged out successfully"
  });
};
async sessions(req: Request,res: Response) {
  const sessions = await authService.getSessions(req.user!.id);
  res.json({
    success: true,
    data: sessions,
  });
}
async revokeSession(req: Request,res: Response) {
  let { sessionId } = req.params;
  if (Array.isArray(sessionId)) {
    sessionId = sessionId[0];
  }

  if (!sessionId) {
    throw new ApiError(400,"Session ID is required");
  }

  await authRepository.revokeSession(sessionId, req.user!.id);
  return res.json({
    success: true,
    message: "Session revoked successfully",
  });
  }
async logoutAllDevices(req: Request,res: Response) {
  await authRepository.revokeAllSessions(req.user!.id);
  res.clearCookie("token");
  res.clearCookie("refreshToken");
  return res.json({
    success: true,
    message: "Logged out from all devices successfully",
  });
}
async forgotPassword(req: Request,res: Response) {
  const result = await authService.forgotPassword(req.body);
  return res.json({
    success: true,
    data: result,
  });
}
async resetPassword(req: Request,res: Response){
  await authService.resetPassword(req.body);

  return res.json({
    success: true,
    message: "Password reset successful",
  });
}
}
export const authController = new AuthController();

