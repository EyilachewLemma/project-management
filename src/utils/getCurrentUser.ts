import type { Request } from "express";

export const getCurrentUser = (req: Request) => {
  if (!req.user) {
    throw new Error("User not found");
  }

  return req.user;
};