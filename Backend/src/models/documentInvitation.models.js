import mongoose from "mongoose";

const documentInvitationSchema = new mongoose.Schema({

    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    invitedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    invitedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    role: {
        type: String,
        enum: ["editor", "viewer"],
        required: true
    },

    tokenHash: {
        type: String,
        required: true,
        unique: true
    },

    status: {
        type: String,
        enum: ["pending", "accepted", "rejected", "expired"],
        default: "pending"
    },

    expiresAt: {
        type: Date,
        required: true
    }

}, { timestamps: true });


export const DocumentInvitation = mongoose.model(
    "DocumentInvitation",
    documentInvitationSchema
);