import { pool } from "../../db";
import type { IUpdateUser, IUser } from "./user.interface";
import bcrypt from "bcryptjs";


//* Create User Service
const createUserIntoDB = async (payload: IUser) => {

    const { name, email, password, age, role } = payload;
    const hashPassword =  await bcrypt.hash(password,10);

    // console.log(hashPassword); //$2b$10$OxdmOX81p8Y
    const result = await pool.query(`
    INSERT INTO users(name, email, password, age, role)
    VALUES ($1,$2,$3,$4,COALESCE($5, 'User'))
    RETURNING *
    `,
        [name, email, hashPassword, age, role] //!COALESCE sets default value for role as null but here it will be 'user' if not provided 
    );
    //* removes password from the obj
    delete result.rows[0].password; 
    //* result->controller
    return result;

}

//* Retrieve all user service
const getAllUsersFromDB = async () => {
    const result = await pool.query(`
    SELECT * FROM users
    `);
    return result;
}
//* Retrieve single user service
const getSingleUserFromDB = async (id: string) => {
    const result = await pool.query(`
        SELECT * FROM users WHERE id=$1;
        `, //$1 = blank slot
        [id] //the value for the slot
    );
    return result;
}
//* Update user service
const updateUserFromDB = async (payload: IUpdateUser, id: string) => {
    const { name, password, age, is_Active } = payload;
    const result = await pool.query(`
      UPDATE users
      SET
      name=COALESCE($1,name),
      password=COALESCE($2,password),
      age=COALESCE($3,age),
      is_Active=COALESCE($4,is_Active),
      updated_at=NOW()
      WHERE id=$5 RETURNING *
      `,
        [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
    );
    return result;
}
//* Delete user service
const deleteUserFromDB = async(id: string) => {
    const result = await pool.query(`
    DELETE FROM users WHERE id=$1
    
    `, [id]);// $1 = blank slot, [id] = value for the slot
    return result;
}

// * all listed userservice query funtions
export const userService = {
    createUserIntoDB,
    getAllUsersFromDB,
    getSingleUserFromDB,
    updateUserFromDB,
    deleteUserFromDB
}