import { Request } from "express";
import { Auth } from "typeorm";
export interface AuthUser {
    id:string;
    fullName:string;
    email:string;
    regNo?:string;
    role?:Role;
}
export interface Role{
    roleId:number;
    roleName:string;
    description?:string;
}

export interface UserReq extends Request{
    user?:AuthUser;
    cookies:{
        access_token?:string
    }
}


