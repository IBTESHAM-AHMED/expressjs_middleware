import bcrypt from "bcryptjs";
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import config from "../../config";


const loginUserIntoDB = async (payload: {
    email: string;
    password: string
}) => {

    // TODO Check if the user exist
    const { email, password } = payload;
    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `,
        [email]
    )
    const userData = user.rows[0]; // data of the row that matches the email
    // console.log(user.rows[0]);  // shows user data 
    if (user.rowCount === 0) {
        throw new Error(" Invalid credentials")
    }
    // TODO: Check if the password match
    const matchPassword = await bcrypt.compare(password, userData.password);
    if (!matchPassword) {
        throw new Error(" Invalid password")
    }
    // TODO: Check the user status
    if (!userData.is_active) {
        throw new Error("Access Denied !!!!")
    }
    // TODO: Genarate JWT Token
    //* JWT(JSON Web Token), a signed "ID card" the server gives the user after login.
    const jwtPayload = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role
    }
    const accessToken = jwt.sign(
        jwtPayload, // the data
        config.jwt_secret , { // secret key: only your server should know it
        expiresIn: "1h"// stops working after 1 hour
    });
    const refreshToken = jwt.sign(
        jwtPayload, // the data
        config.refresh_secret , { // secret key: only your server should know it
        expiresIn: "10d"// stops working after 10 days
    });

    delete userData.password; // delete the password from the userData
    return {accessToken,refreshToken, user: userData};

}

export const authService = {
    loginUserIntoDB
}