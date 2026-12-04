import { Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";


const router = Router();

// Here "/"="/api/v1/users/"" 

//* REGISTER user
router.post("/", userController.createUser); //? sends to controller 

//* GET all users
router.get("/",auth("Admin", "agent"),userController.getAllUsers );

//* GET Single Users
router.get("/:id", userController.getSingleUser);

//* PUT Update User
router.put("/:id", userController.updateUser);

//* DELETE User
router.delete("/:id", userController.deleteUser);

export const userRoute = router;