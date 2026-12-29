import User from "../models/user.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

import crypto from "crypto"

import { send_forget_password_otp, send_verification_otp } from "../utils/email.utils.js";
import { send_email } from "../utils/email.utils.js";
import logger from "../utils/logger.utils.js";
import { otpEmailQueue, passwordOtpEmailQueue } from "../queues/queue.queues.js";

export const test = asyncHandler((req, res) => {
    res.status(200).json(new ApiResponse(200, { message: "test passed" }, "test"))
})

export const register = asyncHandler(async (req, res) => {
    const { username, email, fullName, password } = req.body

    if ([username, email, fullName, password].some(e =>
        e == undefined || e.trim() == ""
    )) {
        throw new ApiError(401, "Invalid credentials.")
    }

    const userExists = await User.findOne({ $or: [{ username }, { email }] })

    if (userExists) {
        throw new ApiError(409, "User already exists. LogIn")
    }

    const user = await User.create({
        username, email, fullName, password
    })

    if (!user) {
        throw new ApiError(401, "Failed to create User.")
    }

    const otp = user.generateOTP();

    if (!otp) {
        throw new ApiError(400, "otp not created")
    }

    try {
        // await send_email({
        //     email,
        //     subject: "verify your email.",
        //     mailGenContent: send_verification_otp(fullName, otp),
        // });

        await otpEmailQueue
            .add(
                "send-verification-otp",
                {
                    email,
                    fullName: user.fullName,
                    otp
                }
            );



    } catch (error) {
        throw new ApiError(404, error)
    }


    // logger.info({ otp: otp }, "--->")

    user.save({ validateBeforeSave: false })

    return res.status(201).json(new ApiResponse(201, {
        user
    }, "Registered."))

})

export const verify_email = asyncHandler(async (req, res) => {
    const { otp } = req.body

    if (!otp) {
        throw new ApiError(400, "Otp not found.")
    }

    // logger.info({ otp: otp }, "otp: ")

    let hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    // logger.info({ hashedOtp: hashedOtp }, "Hased otp")

    const user = await User.findOne({
        $and: [
            { email_Token: hashedOtp },
            { email_Token_Expiary: { $gt: new Date() } }
        ]
    });

    if (!user) {
        throw new ApiError(400, "Invalid OTP")
    }

    user.isEmailVerified = true



    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    if (!refreshToken || !accessToken) {
        throw new ApiError(500, "Something went wrong, loggin in.")
    }

    const encryptedRefresh = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")

    user.refreshToken = encryptedRefresh

    user.email_Token = undefined
    user.email_Token_Expiary = undefined


    await user.save({ validateBeforeSave: true })

    // const userResult = await User.findById(user._id).select(
    //     "-password -refreshToken",
    // );
    if (user.refreshToken == crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")) {

        logger.info(true)

    }

    const options = {
        httpOnly: true,

        sameSite: "strict",
    };

    return res.status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(200, null, "Verified."))
})

export const resend_verification_mail = asyncHandler(async (req, res) => {

    const { email } = req.body

    if (!email) {
        throw new ApiError(401, "Email not found.")
    }
    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(401, "Failed to create User.")
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email already verified")
    }

    const otp = user.generateOTP();

    if (!otp) {
        throw new ApiError(500, "OTP generation failed.");
    }
    await user.save({ validateBeforeSave: false })

    try {
        // await send_email({
        //     email,
        //     subject: "verify your email.",
        //     mailGenContent: send_verification_otp(user.fullName, otp),
        // });

        await otpEmailQueue
            .add(
                "send-verification-otp",
                {
                    email,
                    fullName: user.fullName,
                    otp
                }
            );
    } catch (error) {
        throw new ApiError(500, "Failed to send verification email.");
    }

    return res.status(201).json(new ApiResponse(201, {
        user
    }, "Registered."))


})

export const logIn = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body

    if (!(email || username) || !password) {
        throw new ApiError(400, "Invalid credentials.")
    }

    // const user = await User.findOne({
    //     $or: [
    //         { username: username || null },
    //         { email: email || null }
    //     ]
    // })

    const user = await User.findOne(
        email
            ? { email: email.toLowerCase().trim() }
            : { username: username.trim() }
    );

    if (!user) {
        throw new ApiError(404, "user not found")
    }

    if (!user.isEmailVerified) {
        throw new ApiError(400, "Email not verified. Verify Email.")
    }

    const matchPassword = await user.matchPassword(password)

    if (!matchPassword) {
        throw new ApiError(401, "Password did not match.")
    }

    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    const encryptedRefresh = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")

    user.refreshToken = encryptedRefresh

    await user.save({ validateBeforeSave: false })

    const userResult = await User.findById(user._id).select(
        "-password -refreshToken",
    );


    if (user.refreshToken == crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")) {

        logger.info(true)

    }

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    };

    return res.status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(200, userResult, "User logged In."))
})

export const logoutUser = asyncHandler(async (req, res) => {
    const user = req.user;

    await User.findByIdAndUpdate(
        user._id,
        {
            $unset: {
                refreshToken: 1
            }
        }
    );

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, null, "Logged out successfully."));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, "User authenticated.")
    );
});

export const getMe = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, "User authenticated.")
    );
});

export const checkPassword = asyncHandler(async (req, res) => {

    const getUser = req.user;

    const user = await User.findById(getUser._id)
    if (!user) {
        throw new ApiError(404, "User not found.")
    }

    const { current_password } = req.body;

    if (!current_password) {
        throw new ApiError(400, "Current password is required.");
    }



    const matchPassword = await user.matchPassword(current_password);

    if (!matchPassword) {
        throw new ApiError(401, "Password did not match.");
    }

    return res.status(200).json(
        new ApiResponse(200, null, "Password matched, time to change it.")
    );
});

export const changePassword = asyncHandler(async (req, res) => {

    const user = req.user;

    const { current_password, new_password, repeat_password } = req.body;

    if (!new_password || !repeat_password) {
        throw new ApiError(400, "All password fields are required.");
    }


    if (new_password !== repeat_password) {
        throw new ApiError(400, "Passwords must match.");
    }

    if (current_password === new_password) {
        throw new ApiError(400, "New password must be different.");
    }

    user.password = new_password;

    await user.save();

    return res.status(200).json(
        new ApiResponse(200, null, "Password updated successfully.")
    );

});

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email, username } = req.body

    if (!email && !username) {
        throw new ApiError(401, "invalida credentials.")
    }
    const user = await User.findOne(
        email
            ? { email: email.toLowerCase().trim() }
            : { username: username.trim() }
    );

    if (!user) {
        throw new ApiError(404, "user not found")
    }

    const otp = user.generateForgotOTP();

    if (!otp) {
        throw new ApiError(400, "otp not created")
    }

    // logger.info({ otp: otp }, "OTP: ")

    await user.save({ validateBeforeSave: false })

    try {
        // await send_email({
        //     email: user.email,
        //     subject: "verify your email.",
        //     mailGenContent: send_forget_password_otp(user.fullName, otp),
        // });


        await passwordOtpEmailQueue.add(
            "send-password-reset-otp",
            {
                email: user.email,
                fullName: user.fullName,
                otp
            }
        );
    } catch (error) {
        throw new ApiError(404, error)
    }


    return res.status(200).json(new ApiResponse(200, null, "otp sent"))


})

export const validateForgottenPassword = asyncHandler(async (req, res) => {

    const { otp } = req.body;

    if (!otp) {
        throw new ApiError(401, "Otp is reqired")
    }

    let hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    // console.log("Hased otp", hashedOtp);

    // logger.info({ hashedOtp }, "Hased otp")


    const user = await User.findOne({
        $and: [
            { forgot_otp: hashedOtp },
            { forgot_otp_Expiary: { $gt: new Date() } }
        ]
    });

    if (!user) {
        throw new ApiError(400, "Invalid OTP")
    }

    user.forgot_otp_Expiary = undefined;
    user.forgot_otp = undefined;

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, user._id, "Email validated"))

})

export const updatePassword = asyncHandler(async (req, res) => {
    const { userId, new_password, repeat_password } = req.body;

    if (!new_password || !repeat_password) {
        throw new ApiError(400, "All password fields are required.");
    }


    if (new_password !== repeat_password) {
        throw new ApiError(400, "Passwords must match.");
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new ApiError(404, "User not found.")
    }
    user.password = new_password;

    await user.save();

    return res.status(200).json(
        new ApiResponse(200, null, "Password updated successfully.")
    );

});


// export const getCurrentUser = asyncHandler()
