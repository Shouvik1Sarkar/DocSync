import bcrypt from "bcrypt"
import mongoose from "mongoose";
import crypto from "crypto"
import jwt from "jsonwebtoken"

const documentSchema = new mongoose.Schema(
    {
        document_name: {
            type: String,
            trim: true,
            default: "unnamed file",
            maxlength: 100
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Current persisted Yjs document state
        document_data: {
            // type: String,
            type: Buffer,
            default: null
        },

        // Optional description
        description: {
            type: String,
            trim: true,
            default: ""
        },

        // Document visibility / lifecycle
        isDeleted: {
            type: Boolean,
            default: false
        },

        lastEditedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        lastEditedAt: {
            type: Date,
            default: Date.now
        }

    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);
documentSchema.virtual("members", {
    ref: "DocumentMember",
    localField: "_id",
    foreignField: "documentId"
});

documentSchema.virtual("versions", {
    ref: "DocumentVersion",
    localField: "_id",
    foreignField: "documentId"
});
const Document = mongoose.model("Document", documentSchema);

export default Document;
