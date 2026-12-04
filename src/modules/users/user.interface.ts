export interface IUser {
name: string;
email: string;
password: string;
age?: number|null;
is_Active?: boolean;
role?: string;
}


//? Type for update payload, derived from IUser (single source of truth)

export type IUpdateUser = Partial<Omit<IUser, "email">>; // Result: { name?, password?, age?, is_Active? }

//* Omit<IUser, "email"> -> IUser without email (email is not updatable)
//* Partial<...> -> makes all remaining fields optional (update any 1+ fields)
