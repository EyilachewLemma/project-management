import {z} from "zod"
export const userSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
  email: z.email("Invalid email"),
  userType:z.enum(['STAFF','CLIENT']).optional(),
  password: z.string().min(8,"Password must be at least 8 characters")
    .regex(/[A-Z]/,"Password must contain uppercase letter")
    .regex(/[a-z]/,"Password must contain lowercase letter")
    .regex(/[0-9]/,"Password must contain a number")
    .regex(/[^A-Za-z0-9]/,"Password must contain special character"),
});


export type UserDto = z.infer<typeof userSchema>