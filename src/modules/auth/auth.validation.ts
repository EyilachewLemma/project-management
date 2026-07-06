import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
  email: z.email("Invalid email"),
  userType:z.enum(['STAFF','CLIENT']).optional(),
  password: z.string().min(8,"Password must be at least 8 characters")
    .regex(/[A-Z]/,"Password must contain uppercase letter")
    .regex(/[a-z]/,"Password must contain lowercase letter")
    .regex(/[0-9]/,"Password must contain a number")
    .regex(/[^A-Za-z0-9]/,"Password must contain special character"),
});

export const verifyEmailSchema = z.object({ token: z.string().min(1), });

export const loginSchema = z.object({
  email: z.email("Invalid email"),
  password: z.string().min(1,"Password is required"),
});
export const forgotPasswordSchema = z.object({
    email: z.email(),
  });
export const resetPasswordSchema = z.object({
    token: z.string().min(1,"Token is required"),
    newPassword: z.string().min(8,"Password must be at least 8 characters")
    .regex(/[A-Z]/,"Password must contain uppercase letter")
    .regex(/[a-z]/,"Password must contain lowercase letter")
    .regex(/[0-9]/,"Password must contain a number")
    .regex(/[^A-Za-z0-9]/,"Password must contain special character"),
  });

// exprt type definitions
export type RegisterDto = z.infer<typeof registerSchema>;
export type VerifyEmailDto = z.infer<typeof verifyEmailSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;