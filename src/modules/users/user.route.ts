import { Router } from "express";

import { userController } from "./user.controller";

const router = Router();

// Here "/"="/api/v1/users/"" 

//* REGISTER user
router.post("/", userController.createUser); //? sends to controller 

//* GET all users
router.get("/",userController.getAllUsers );

//* GET Single Users
router.get("/:id", userController.getSingleUser);

//* PUT Update User
router.put("/:id", userController.updateUser);

//* DELETE User
router.delete("/:id", userController.deleteUser);

export const userRoute = router;