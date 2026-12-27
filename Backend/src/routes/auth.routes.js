import express from "express";
import { changePassword, checkPassword, forgotPassword, getCurrentUser, logIn, logoutUser, register, test, updatePassword, validateForgottenPassword, verify_email } from "../controllers/auth.controllers.js";
import logInAuth from "../middleware/authCheck.middleware.js";

const authRoute = express.Router()

authRoute.get("/authTest", test)
authRoute.post("/register", register)
authRoute.post("/verify", verify_email)
authRoute.post("/logIn", logIn)
authRoute.get("/log-out", logInAuth, logoutUser)
authRoute.get("/current-user", logInAuth, getCurrentUser);
authRoute.post("/check-password", logInAuth, checkPassword);
authRoute.post("/change-password", logInAuth, changePassword);

authRoute.post("/forgot-password", forgotPassword);
authRoute.post("/validate-forgot-otp", validateForgottenPassword);
authRoute.post("/update-password", updatePassword);

export default authRoute