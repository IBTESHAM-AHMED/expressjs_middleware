import type { NextFunction, Request, Response } from "express";


const auth = (req:Request, res:Response, next:NextFunction)=>{
    
    // todo: Check if the token is present in the request header
    // console.log(req.headers.authorization);
    const token =req.headers.authorization; //s
    if(!token){
         res.status(401).json({
            success: false,
            message: "Unauthorized Access!!",
          
        })
    }
    next();
};

export default auth;