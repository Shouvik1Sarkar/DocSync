import bcrypt from "bcrypt"
import mongoose from "mongoose";
import crypto from "crypto"
import jwt from "jsonwebtoken"

import {
    ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRY,
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRY
} from "../config/env.config.js"

const userSchema = new mongoose.Schema(
    {
        // Profile
        username: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 30,
            unique: true,
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            unique: true,
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        },

        fullName: {
            type: String,
            trim: true,
            maxlength: 100,
        },

        avatar: {
            type: String,
            default: null,
        },

        password: {
            type: String,
            required: true,
        },

        // Account status
        status: {
            type: String,
            enum: ["active", "suspended", "deleted"],
            default: "active",
        },

        refreshToken: {
            type: String
        },

        // User activity
        lastActiveAt: {
            type: Date,
            default: null,
        },

        email_Token: {
            type: String,
        },

        email_Token_Expiary: {
            type: Date,
        },

        forgot_otp: {
            type: String
        },

        forgot_otp_Expiary: {
            type: Date
        },
        deleted_at: {
            type: Date,
        }

    },
    {
        timestamps: true,
    }
);



userSchema.pre("save", async function () {
    if (!this.isModified("password")) return

    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.generateOTP = function () {
    const num = crypto.randomInt(100000, 1000000).toString();

    let hashedOtp = crypto.createHash("sha256").update(num).digest("hex");

    this.email_Token = hashedOtp;
    this.email_Token_Expiary = new Date(Date.now() + 20 * 60 * 1000);
    return num;
};

userSchema.methods.matchPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign({ _id: this._id }, ACCESS_TOKEN_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
    });
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign({ _id: this._id }, REFRESH_TOKEN_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
    });
};

userSchema.methods.generateForgotOTP = function () {
    const num = crypto.randomInt(100000, 1000000).toString();

    let hashedOtp = crypto.createHash("sha256").update(num).digest("hex");

    this.forgot_otp = hashedOtp;
    this.forgot_otp_Expiary = new Date(Date.now() + 20 * 60 * 1000);
    return num;
};

const User = mongoose.model("User", userSchema);

export default User;
