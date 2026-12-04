import { Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";
import { User_Role } from "../../types";


const router = Router();

// Here "/"="/api/v1/users/"" 

//* REGISTER user
router.post("/", userController.createUser); //? sends to controller 

//* GET all users
router.get("/", auth(User_Role.admin, User_Role.agent), userController.getAllUsers);

//* GET Single Users
router.get("/:id", auth(User_Role.admin, User_Role.user), userController.getSingleUser);

//* PUT Update User
router.put("/:id", auth(User_Role.admin, User_Role.user), userController.updateUser);

//* DELETE User
router.delete("/:id", auth(User_Role.admin, User_Role.user),userController.deleteUser);

export const userRoute = router;