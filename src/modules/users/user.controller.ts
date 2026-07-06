import type { Request, Response } from "express";
import { userService } from "./user.service";

 export class UserController {
async getAllStaffs(req: Request,res: Response){
const staffs = await userService.getAllStaffs()

res.status(200).json({
  status:true,
  message:"Users Data retrived successfully",
  data:staffs

})
 
};
async getAllClients(req: Request,res: Response){
const users = await userService.getAllUsers();
res.status(200).json({
  status:true,
  message:"Users Data retrived successfully",
  data:users

})
 
};
async register(req: Request,res: Response){
  const user = await userService.registerUser(req.body)

  return res.status(201).json({
    status:true,
    message: "User created successfully",
    data:user
  });
};
async updateProfile( req: Request, res: Response){
  const {id, name, userType } = req.body;

  const user = await userService.updateUser(id,name,userType)

  return res.json(user);
};
}

export const userController = new UserController()