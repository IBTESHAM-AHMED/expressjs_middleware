import type { NextFunction, Request, Response } from "express";

import jwt from 'jsonwebtoken';
import config from "../config";
import { pool } from "../db";
import type { Role } from "../types";



const auth = (...roles: Role[]) => { //
    return async (req: Request, res: Response, next: NextFunction) => {
        try {

            // todo: Check if the token is present in the request header
            // console.log(req.headers.authorization);
            const token = req.headers.authorization; //
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized Access!!"
                })
            }
            // todo: Verify Token
            //! jwt.verify(token, secret): returns the token's data if valid, else throws an error
            const decode = jwt.verify(token as string, config.jwt_secret) as jwt.JwtPayload;

            //* decode = the data we passed to jwt.sign() in auth.service.ts

            // console.log(decode); 
            // {id: 12,name: 'Rashid Mia',email: 'rashid@gmail.com',iat: 1796283056,exp: 1796286656}

            const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
    
        `, [decode.email])
            // todo:Check if the user exists
            if (user.rowCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User not found!!"
                })
            }

            // todo: Check if the user is active
            if (!user.rows[0].is_active) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden!"
                })
            }
            // todo: check user role
            // roles = ["Admin", "Agent","User"]
            // user.role = "Admin"
            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized Access!!"
                })
            }
            req.user = decode;
            // console.log(req); 
            next();
        } catch (error) {
            next(error);
        }
    };
}

export default auth;