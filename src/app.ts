import express, { type Application, type Request, type Response } from "express"
import { pool } from "./db";
import { userRoute } from "./modules/users/user.route";
import { profileRoute } from "./modules/profile/profile.route";
import { authRoute } from "./modules/auth/auth.route";
import logger from "./middleware/logger";
import globalErrorHandler from "./middleware/globalErrorHandler";
import cors from "cors";
import cookieParser from "cookie-parser";

const app: Application = express()

const corsOptions = {
  origin: 'http://localhost:8000',
  optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
}
app.use(cors(corsOptions));

app.use(cookieParser());
app.use(express.json()); //built-in middleware
app.use(express.text()); //built-in middleware
app.use(express.urlencoded({ extended: true })); //built-in middleware
app.use(logger); //custom middleware logger


//* User ->route
app.use("/api/v1/users", userRoute)
//* Profile ->route
app.use("/api/v1/profiles",profileRoute )
//* Auth ->route
app.use("/api/v1/auth", authRoute)

app.get('/', (req: Request, res: Response) => {
    // res.send('This is Root Route!')
    res.status(200).json({
        success: true,
        message: "this is root route ",
        author: "Ibtesham"
    })
})
app.use(globalErrorHandler);

export default app;