import type { UserTypes } from "../../generated/prisma";
import { userRepository } from "./user.repository";
import type { UserDto } from "./user.validation";

export class UserService {
    async registerUser (user:UserDto){
        return userRepository.register(user)
    }
    async getAllStaffs(){
        return userRepository.getAllStaffs()
    }
    async getAllUsers(){
        return userRepository.getAllClients()
    }
    async updateUser(id:string,name:string,userType:UserTypes){
          return userRepository.updateUser(id,name,userType)
    }
}

export const userService = new UserService()