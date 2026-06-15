import { addHours } from "date-fns";
import { ApiError } from "../../utils/ApiError";
import {authRepository,} from "./auth.repository";
import {passwordService,} from "../../services/password.service";
import {tokenService,} from "../../services/token.service";
import type {RegisterDto,VerifyEmailDto,LoginDto, ForgotPasswordDto, ResetPasswordDto,} from "./auth.validation";
import { MAX_LOGIN_ATTEMPTS,ACCOUNT_LOCK_MINUTES,SESSION_DAYS, MAX_FORGOT_PASSWORD_ATTEMPTS,} from "./auth.constants";
import { UAParser } from "ua-parser-js";
import { jwtService } from "../../services/jwt.service";
import { env } from "../../config/env";
import { emailService } from "../../services/email.services";
import {  verifyEmailTemplate,} from "../../templates/verify-email.template";
import { resetPasswordTemplate,} from "../../templates/reset-password.template";
import { auditService } from "../audit/audit.service";
import { AUDIT_ACTIONS, RESOURCE_TYPES } from "../audit/audit.constants";
import { Prisma } from "../../generated/client";
import { redisService } from "../../services/redis.service";
import { success } from "zod";


export class AuthService {
   private isLocked( user: any) {
       return (user.lockUntil && user.lockUntil > new Date() );
       }
  async register(dto:RegisterDto) {
   
    const passwordHash = await passwordService.hash(dto.password);
   try{
    const user = await authRepository.createUser({name: dto.name,email: dto.email,password: passwordHash,   });

    const verificationToken = tokenService.generateToken();

    const tokenHash = tokenService.hashToken(verificationToken);

    await authRepository.createEmailVerification({userId: user.id,tokenHash,expiresAt:addHours(new Date(),24)});

    const verificationUrl = `${env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    await emailService.sendEmail(user.email,"Verify Your Email",verifyEmailTemplate(user.name,verificationUrl));
   
    return {user,verificationToken };
}
   catch(error){
    if (
      error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" ) {
      throw new ApiError(409, "Email already exists");
    }
  throw new ApiError(500,"Error creating user");
 }


  }
  async verifyEmail(dto: VerifyEmailDto,metadata: {ipAddress: string | null;userAgent: string | null; }) {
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
  // recored audit log
       auditService.log({
              userId: verification.userId ?? null,
              action: AUDIT_ACTIONS.EMAIL_VERIFIED,
              resourceType: RESOURCE_TYPES.USER,
              resourceId: verification.userId ?? null,
              userAgent: metadata.userAgent ?? null,
              ipAddress: metadata.ipAddress ?? null,
              success: true,
            });

  return { success: true,userId: verification.userId,message: "Email verified successfully", };
}


async login( dto: LoginDto, metadata: {ipAddress?: string;userAgent?: string; }) {
  // checke if login attempts exceed max limit
  const attempts = await redisService.get(`login:${dto.email}`);

if (attempts && Number(attempts) >= MAX_LOGIN_ATTEMPTS) {
  throw new ApiError(429,"Too many login attempts");
  }
  const user = await authRepository.findUserByEmail(dto.email);
  
if (!user || !user.password) {
  throw new ApiError(401,"Invalid credentials");
}

if (user.deletedAt) {
  throw new ApiError(403, "Account disabled");
}
if (!user.emailVerified) {
  // resend email verification if the previous is expired or missing
  const latestVerification = user.emailVerifications?.reduce((latest, current) => {
    if (!latest) return current;
    return current.expiresAt > latest.expiresAt ? current : latest;
  }, undefined as typeof user.emailVerifications extends Array<infer U> ? U | undefined : undefined);

  if (!latestVerification || latestVerification.expiresAt < new Date()) {
    const key = `verify-email:${user.id}`;
    const alreadySent = await redisService.get(key);

 if (!alreadySent) {
    const verificationToken = tokenService.generateToken();
    const tokenHash = tokenService.hashToken(verificationToken);
    await authRepository.createEmailVerification({userId: user.id,tokenHash,expiresAt: addHours(new Date(), 24)});

    const verificationUrl = `${env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
    await emailService.sendEmail(user.email,"Verify Your Email",verifyEmailTemplate(user.name,verificationUrl));

   await redisService.set(key, "1",ACCOUNT_LOCK_MINUTES * 60);
}
  
  }
  throw new ApiError(403,"Please verify your email first");
}
if (user.status !== "ACTIVE") {
  throw new ApiError(403,"Account not active");
}
if (this.isLocked(user)) {
  throw new ApiError(423,"Account temporarily locked");
}
const validPassword = await passwordService.verify(user.password,dto.password);
if (!validPassword) {
  const attempts = user.failedLoginAttempts + 1;
  const updateData: any = {failedLoginAttempts:attempts,};
  if (attempts >= MAX_LOGIN_ATTEMPTS) {
    updateData.lockUntil = new Date(Date.now() + ACCOUNT_LOCK_MINUTES * 60 * 1000);
  }

  await authRepository.updateUser(user.id,updateData);
  // recored audit log
       auditService.log({
              userId: user.id ?? null,
              action: AUDIT_ACTIONS.LOGIN_FAILED,
              resourceType: RESOURCE_TYPES.USER,
              resourceId: user.id ?? null,
              userAgent: metadata.userAgent ?? null,
              ipAddress: metadata.ipAddress ?? null,
              success: false,
            });
  // increament redis key
  const attempt = await redisService.increment(`login:${dto.email}`);
  if(attempt == 1){
    await redisService.expire(`login:${dto.email}`,ACCOUNT_LOCK_MINUTES * 60);
  }
  if (attempt > MAX_LOGIN_ATTEMPTS) {
    throw new ApiError(429,"Too many login attempts" );
  }
    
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

const rawRefreshToken = tokenService.generateToken();
const tokenHash = tokenService.hashToken(rawRefreshToken);
const { session, refreshToken } = await authRepository.createSessionWithRefreshToken({
  sessionData,
  refreshTokenData: {tokenHash,userId: user.id, expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),},
});
const accessToken = jwtService.generateAccessToken({sub: user.id,email: user.email,name: user.name, });
// recored audit log
void auditService.log({userId: user.id ?? null,action: AUDIT_ACTIONS.LOGIN_SUCCESS,resourceType: RESOURCE_TYPES.USER,resourceId: user.id ?? null,userAgent: metadata.userAgent ?? null,ipAddress: metadata.ipAddress ?? null,success: true,});

// delete redis key on successful login

await redisService.delete(`login:${dto.email}`);

return {accessToken,refreshToken: rawRefreshToken,user: { id: user.id,name: user.name,email: user.email,}};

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
try {
  await authRepository.refreshSessionToken({
    oldRefreshTokenId: storedToken.id,
    newRefreshTokenData: {
      tokenHash: newTokenHash,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const accessToken = jwtService.generateAccessToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
} catch (error) {
  throw new ApiError(500, "Error refreshing token");
}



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
   await authRepository.deactivateSession(session.id);

 }
}
async getSessions(userId: string) {
  return authRepository.getUserSessions(userId);
}
async logoutAllDevices(userId: string){
  await authRepository.revokeAllSessions(userId);
}
async forgotPassword(dto: ForgotPasswordDto){
  // check if user attempted forgotpassword before
  const existing = await redisService.get(`forgot-password:${dto.email}`);
      if (existing) {
        throw new ApiError(429,"Try again later");
      }
  await redisService.set(`forgot-password:${dto.email}`,"1",MAX_FORGOT_PASSWORD_ATTEMPTS * 60);

  const user = await authRepository.findUserByEmail(dto.email);
  //Never reveal whether email exists.
  if (!user) {
     return {
      success: true,
      message: "If the email exists, a password reset link has been sent.",
      resetToken: null,
};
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
      success: true,
      message: "If the email exists, a password reset link has been sent.",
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