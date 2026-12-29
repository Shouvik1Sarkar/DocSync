import crypto from "crypto"
import jwt from "jsonwebtoken";
import ApiError from "../utils/ApiError.utils.js";

import {
    ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET
} from "../config/env.config.js";

import User from "../models/user.models.js";
import logger from "../utils/logger.utils.js";


const logInAuth = async (req, res, next) => {

    const accessToken = req.cookies?.accessToken;
    const refreshToken = req.cookies?.refreshToken;



    if (accessToken) {

        try {

            const decodedData = jwt.verify(
                accessToken,
                ACCESS_TOKEN_SECRET
            );

            const user = await User.findById(decodedData._id)
                .select("-password -refreshToken");

            if (!user) {
                throw new ApiError(401, "User not found.");
            }

            req.user = user;

            return next();

        } catch (error) {

            // Only fall back to refresh for an expired access token.
            if (error.name !== "TokenExpiredError") {
                return next(
                    new ApiError(401, "Invalid access token.")
                );
            }

        }
    }


    if (!refreshToken) {
        return next(
            new ApiError(401, "Authentication required.")
        );
    }

    const hashedToken = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")

    try {

        const decodedRefreshToken = jwt.verify(
            refreshToken,
            REFRESH_TOKEN_SECRET
        );

        const user = await User.findById(decodedRefreshToken._id);

        if (!user) {
            throw new ApiError(401, "User not found.");
        }

        // hashtoken
        // console.log("=", user.refreshToken)
        // console.log("-", refreshToken)
        // console.log("-", hashToken(refreshToken))
        const isRefreshTokenValid =
            user.refreshToken === hashedToken;
        // console.log(isRefreshTokenValid)
        if (!isRefreshTokenValid) {
            throw new ApiError(401, "Invalid refresh token.");
        }


        const newAccessToken = user.generateAccessToken();

        logger.info("new Access token")

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/"
        };



        res.cookie(
            "accessToken",
            newAccessToken,
            options
        );


        req.user = user;

        return next();

    } catch (error) {
        logger.error({ err: error }, "error")

        return next(
            new ApiError(401, "Session expired. Please log in again.")
        );
    }
};

export default logInAuth;


function hashToken(refreshToken) {
    return crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")
}