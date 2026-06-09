import type { Request, Response } from "express";
import { prisma } from "../../config/prisma";
import { hashPassword } from "../../utils/bcrypt";
import { getCurrentUser } from "../../utils/getCurrentUser";

export const getAllUsers = async (req: Request,res: Response) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      emailVerified: true,
      emailVerifiedAt: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      emailVerifications: true,
    },
  });

  return res.json(users);
};
export const register = async (req: Request,res: Response) => {
  const { name, email, password } = req.body;  
  const existingUser = await prisma.user.findUnique({ where: { email }});

  if (existingUser) {
    return res.status(409).json({
      message: "Email already exists"
    });
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword
    }
  });

  return res.status(201).json({
    message: "User created",
    user
  });
};
export const updateProfile = async ( req: Request, res: Response) => {
  const { name, image } = req.body;
   const currentUser = getCurrentUser(req);

  const user = await prisma.user.update({
    where: {
      id: currentUser.id
    },
    data: {
      name,
      image
    }
  });

  return res.json(user);
};