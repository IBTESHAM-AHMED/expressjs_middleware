import type { Request, Response } from "express";
import { pool } from "../../db";
import { userService } from './user.service';


//? CREATE user controller
const createUser = async (req: Request, res: Response) => {
    try {
        //* route->userService
        const result = await userService.createUserIntoDB(req.body); // sends to DB service

        res.status(201).json({
            success: true,
            message: "User Created!! ",
            data: result.rows[0],
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }

}
//? GET all users controller
const getAllUsers = async (req: Request, res: Response) => {
    try {

        // console.log("From Controller", req.user);
        //  From Controller      {
        //   id: 12,
        //   name: 'Rashid Mia',
        //   email: 'rashid@gmail.com',
        //   iat: 1796404222,
        //   exp: 1796407822
        // }
        const result = await userService.getAllUsersFromDB(); // sends to DB service
        res.status(200).json({
            success: true,
            message: "Users retrieved successfully!!",
            data: result.rows
        })
        // console.log(result);
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }
}
//? GET Single user controller
const getSingleUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params; // get id from URL

        const result = await userService.getSingleUserFromDB(id as string); // sends to DB service


        // console.log(result);
        if (result.rows.length === 0) {
            throw new Error("User not found!");   // jumps straight to catch
        }
        res.status(200).json({
            success: true,
            message: "user retrieved successfully!",
            data: result.rows[0],
        })

    } catch (error: any) {

        res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }

}
//? PUT Update User controller
const updateUser = async (req: Request, res: Response) => {

    try {
        const { id } = req.params;
        const result = await userService.updateUserFromDB(req.body, id as string); // sends to DB service

        // console.log(result);
        if (result.rowCount === 0) {
            res.status(404).json(
                {
                    success: false,
                    message: "User not Found"
                });
        }
        res.status(200).json({
            success: true,
            message: "User Updated successfully!",
            data: result.rows[0],
        })
    } catch (error: any) {

        res.status(500).json({
            success: false,
            message: error?.message,
            error: error,
        });
    }

}
//? DELETE User controller
const deleteUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const result = await userService.deleteUserFromDB(id as string);

        // console.log(result); //? shows  rowCount: 0, meaning deleted nothing
        if (result.rowCount === 0) {
            res.status(404).json(
                {
                    success: false,
                    message: "User not Found"
                });
        }

        res.status(200).json({
            success: true,
            message: "User Deleted successfully!",
            // data: result.rows[0], no need cz deleted
        });
    } catch (error: any) {
        res.status(500).json(
            {
                success: false,
                message: error?.message,
                error: error,
            });
    }

}

export const userController = { createUser, getAllUsers, getSingleUser, updateUser, deleteUser }