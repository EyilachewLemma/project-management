import { addHours } from "date-fns";
import { ApiError } from "../../utils/ApiError";
import {authRepository,} from "./auth.repository";
import {passwordService,} from "../../services/password.service";
import {tokenService,} from "../../services/token.service";
import type {RegisterDto,VerifyEmailDto,LoginDto, ForgotPasswordDto, ResetPasswordDto,} from "./auth.validation";
import { MAX_LOGIN_ATTEMPTS,ACCOUNT_LOCK_MINUTES,SESSION_DAYS,} from "./auth.constants";
import { UAParser } from "ua-parser-js";
import { jwtService } from "../../services/jwt.service";
import { env } from "../../config/env";
import { emailService } from "../../services/email.services";
import {  verifyEmailTemplate,} from "../../templates/verify-email.template";
import { resetPasswordTemplate,} from "../../templates/reset-password.template";

export class AuthService {

  async register(dto: RegisterDto) {
    const existingUser = await authRepository.findUserByEmail(dto.email);

    if (existingUser) {
      throw new ApiError(409,"Email already exists");
    }

    const passwordHash = await passwordService.hash(dto.password);

    const user = await authRepository.createUser({name: dto.name,email: dto.email,password: passwordHash,   });

    const verificationToken = tokenService.generateToken();

    const tokenHash = tokenService.hashToken(verificationToken );

    await authRepository.createEmailVerification({userId: user.id,tokenHash,expiresAt:addHours(new Date(),24)});

    const verificationUrl = `${env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    await emailService.sendEmail(user.email,"Verify Your Email",verifyEmailTemplate(user.name,verificationUrl));

    return {user,verificationToken };

  }
  async verifyEmail(dto: VerifyEmailDto) {
  const tokenHash = tokenService.hashToken(dto.token);
  const verification = await authRepository.findEmailVerificationByTokenHash(tokenHash);
  if (!verification) {
    throw new ApiError(400,"Invalid verification token" );
  }

  if (verification.verifiedAt) {
    throw new ApiError( 400, "Email already verified" );
  }

  if (verification.expiresAt < new Date()) {
    throw new ApiError(400,"Verification token expired" );
  }

  await authRepository.verifyUserEmail(verification.userId );

  await authRepository.markVerificationUsed(verification.id);

  return { success: true, message: "Email verified successfully" };
}
private isLocked( user: any) {
  return (user.lockUntil && user.lockUntil > new Date() );
}

async login( dto: LoginDto, metadata: {ipAddress?: string;userAgent?: string; }) {
  const user = await authRepository.findUserByEmail(dto.email);

if (!user) {
  throw new ApiError(401,"Invalid credentials");
}
if (user.deletedAt) {
  throw new ApiError(403, "Account disabled");
}
if (!user.emailVerified) {
  throw new ApiError(403,"Please verify email");
}
if (user.status !== "ACTIVE") {
  throw new ApiError(403,"Account not active");
}
if (this.isLocked(user)) {
  throw new ApiError(423,"Account temporarily locked");
}
const validPassword = await passwordService.verify(user.password!,dto.password);
if (!validPassword) {
  const attempts = user.failedLoginAttempts + 1;

  const updateData: any = {failedLoginAttempts:attempts,};

  if (attempts >= MAX_LOGIN_ATTEMPTS) {
    updateData.lockUntil = new Date(Date.now() + ACCOUNT_LOCK_MINUTES * 60 * 1000);
  }

  await authRepository.updateUser(user.id,updateData);

  throw new ApiError(401,"Invalid credentials");
}
await authRepository.updateUser(user.id, {failedLoginAttempts: 0,lockUntil: null,lastLoginAt: new Date()});
const parser = new UAParser(metadata.userAgent);

const result = parser.getResult();

const sessionData: {userId: string;browser?: string;os?: string;userAgent?: string;ipAddress?: string;expiresAt: Date;} = {
  userId: user.id,
  expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
};

if (result.browser.name) {
  sessionData.browser = result.browser.name;
}
if (result.os.name) {
  sessionData.os = result.os.name;
}
if (metadata.userAgent) {
  sessionData.userAgent = metadata.userAgent;
}
if (metadata.ipAddress) {
  sessionData.ipAddress = metadata.ipAddress;
}

const session = await authRepository.createSession(sessionData);
const rawRefreshToken = tokenService.generateToken();
const tokenHash = tokenService.hashToken(rawRefreshToken);
const refreshToken = await authRepository.createRefreshToken({
      tokenHash,
      userId: user.id,
      expiresAt:new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
    });

await authRepository.attachRefreshTokenToSession(session.id,refreshToken.id);
const accessToken = jwtService.generateAccessToken({sub: user.id,email: user.email,name: user.name, });
const refreshTokenJwt = jwtService.generateRefreshToken({sub: user.id,sessionId: session.id, });
return {
  accessToken,
  refreshToken: rawRefreshToken,
  user: { id: user.id,name: user.name,email: user.email,},
};
}
async refresh(refreshToken: string) {
  const tokenHash = tokenService.hashToken(refreshToken);
  const storedToken =  await authRepository.findRefreshToken(tokenHash);
  if (!storedToken) {
  throw new ApiError(401,"Invalid refresh token");
}
if (storedToken.revokedAt) {
  throw new ApiError(401,"Refresh token revoked");
}
if (storedToken.expiresAt < new Date()) {
  throw new ApiError(401,"Refresh token expired");
}
const user =  storedToken.user;
if (!user || user.deletedAt) {
  throw new ApiError(401,"User not found");
}
if (!user.emailVerified) {
  throw new ApiError(401,"Email not verified");
}
if (user.status !== "ACTIVE") {
  throw new ApiError(401,"Account inactive");
}
const newRefreshToken =  tokenService.generateToken();
const newTokenHash =  tokenService.hashToken(newRefreshToken);
const refreshTokenRecord = await authRepository.createRefreshToken({
      tokenHash: newTokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
await authRepository.revokeRefreshToken(storedToken.id,refreshTokenRecord.id);

const session = await authRepository.findSessionByRefreshTokenId(storedToken.id);
if (session) {
  await authRepository.updateSessionRefreshToken(session.id, refreshTokenRecord.id
    );
}
const accessToken = jwtService.generateAccessToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });
  return {
    accessToken,
    refreshToken:
    newRefreshToken,
};
}
async logout(refreshToken: string){
  const tokenHash = tokenService.hashToken(refreshToken);
  const token = await authRepository.findRefreshToken(tokenHash);
     if (!token) {
         return;
      }
 await authRepository.revokeRefreshToken(token.id,token.id);
 const session = await authRepository.findSessionByRefreshTokenId(token.id );
 if (session) {
   if (session) {
  await authRepository.deactivateSession(session.id);
}
 }
}
async getSessions(userId: string) {
  return authRepository.getUserSessions(userId);
}
async logoutAllDevices(userId: string){
  await authRepository.revokeAllSessions(userId);
}
async forgotPassword(dto: ForgotPasswordDto){
  const user = await authRepository.findUserByEmail(dto.email);
  //Never reveal whether email exists.
  if (!user) {
     return;
   }
  //  IGNORE disabled accounts
  if (user.deletedAt) {
     return;
   }
   const token = tokenService.generateToken();
   const tokenHash =  tokenService.hashToken(token);

   await authRepository.createPasswordReset({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  // For now just return the token, later we will email this to user.
  const resetUrl =`${env.FRONTEND_URL}/reset-password?token=${token}`;
  await emailService.sendEmail(user.email,"Reset Your Password",resetPasswordTemplate(user.name,resetUrl));
  return {
  resetToken: token,
};
}
async resetPassword(dto: ResetPasswordDto){
  const tokenHash = tokenService.hashToken(dto.token);
  const resetToken = await authRepository.findPasswordResetByTokenHash(tokenHash);
  if (!resetToken) {
    throw new ApiError(400,"Invalid reset token");
  }
  if (resetToken.expiresAt < new Date()) {
    throw new ApiError(400,"Reset token expired");
  }
  if (resetToken.usedAt) {
    throw new ApiError(400,"Reset token already used");
  }
  const passwordHash = await passwordService.hash(dto.newPassword);
  await authRepository.updatePassword(resetToken.userId,passwordHash);
  await authRepository.markPasswordResetUsed(resetToken.id);
  // Invalidate all existing sessions and tokens
  await authRepository.revokeAllSessions(resetToken.userId);
}
}
export const authService = new AuthService();