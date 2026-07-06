import {prisma} from "../../config/prisma"
import { passwordService } from "../../services/password.service";
import type { UserTypes } from "../../generated/prisma";
import { ApiError } from "../../utils/ApiError";
import type { UserDto } from "./user.validation";

export class UserRepository {
  
 async getAllStaffs(){
  const staffs = await prisma.user.findMany({
    where:{userType:'STAFF'},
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

  return staffs
};
  async getAllClients(){
  const clients = await prisma.user.findMany({
    where:{userType:'CLIENT'},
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

  return clients
};
async register(userData:UserDto) {
  const existingUser = await prisma.user.findUnique({ where: { email:userData.email }});

    if (existingUser) {
    throw new ApiError(409,"Account already exists with this email")
    
    }

  const hashedPassword = await passwordService.hash(userData.password);

  const createData = {
    name: userData.name,
    email: userData.email,
    password: hashedPassword,
    ...(userData.userType !== undefined ? { userType: userData.userType } : {}),
  };

  const user = await prisma.user.create({ data: createData,});
  return user;
};

async updateUser(id:string,name:string,userTyppe:UserTypes){
  const user = await prisma.user.update({
    where: {id},
    data: {
        name:name,
        userType:userTyppe
    }
  });

  return user
};
}
export const userRepository = new UserRepository()