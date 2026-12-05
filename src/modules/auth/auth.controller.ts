import type { Request, Response } from "express";
import { authService } from "./auth.service";

const loginUser = async (req: Request, res:Response)=>{
try {
    const result = await authService.loginUserIntoDB(req.body) ;
    
    // todo:Store refreshToken in cookies 
    const {refreshToken}= result;

    res.cookie("refreshToken",refreshToken,{
        secure: false, //http->false, https->true / In production ->true
        httpOnly: true, // to prevent XSS attack as JavaScript can't read it,
        sameSite:  "lax" ,//"none"|"strict"|"lax"-> CSRF protection(Cross Site Request Forgery)
        // maxAge: 
        path: "/",//send cookies on all routes
        domain: "localhost"
    })
    res.status(200).json({
            success: true,
            message: "User Login Success",
            data: result,
        });
} catch (error:any) {
     res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
}
}
const genarateToken = async (req: Request, res:Response)=>{
try {
    const result = await authService.genarateAccessToken(req.cookies.refreshToken) ;
    
    // console.log(req.cookies.refreshToken);
    res.status(200).json({
            success: true,
            message: "User Login Success",
            data: result,
        });
} catch (error:any) {
     res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
}
}
export const authController={
    loginUser,
    genarateToken,
}