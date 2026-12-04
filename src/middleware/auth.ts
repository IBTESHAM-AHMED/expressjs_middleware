import type { NextFunction, Request, Response } from "express";

import jwt from 'jsonwebtoken';
import config from "../config";
import { pool } from "../db";



const auth = (...roles:any)=>{ //
    return async(req:Request, res:Response, next:NextFunction)=>{
    
    // todo: Check if the token is present in the request header
    // console.log(req.headers.authorization);
    const token =req.headers.authorization; //
    if(!token){
         res.status(401).json({
            success: false,
            message: "Unauthorized Access!!",
          
        })
    }
    // todo: Verify Token
    //*jwt.verify is user to verify the token that we sent in the request header. 2 args(token and secret key).valid token returns the decoded token.
    const decode = jwt.verify(token as string, config.jwt_secret)as jwt.JwtPayload;

    //* decode is the data that we have sent in the jwt.sign() function in auth.service.ts file

    // console.log(decode); 
    // {id: 12,name: 'Rashid Mia',email: 'rashid@gmail.com',iat: 1796283056,exp: 1796286656}

    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
    
        `,[decode.email])
    // todo:Check if the user exists
        if( user.rowCount===0){
            res.status(404).json({
                success: false,
                message: "User not found!!"
            })
        }

    // todo: Check if the user is active
        if( !user.rows[0].is_active){
            res.status(403).json({
                success: false,
                message: "Forbidden!"
            })
        }

        req.user = decode;
        // console.log(req); 
    next();
};
}

export default auth;