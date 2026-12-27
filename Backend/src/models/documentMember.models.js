import mongoose from "mongoose";
const documentMemberSchema = new mongoose.Schema({
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    role: {
        type: String,
        enum: ["owner", "editor", "viewer"],
        default: "viewer"
    }
}, {
    timestamps: true
});

documentMemberSchema.index(
    { documentId: 1, userId: 1 },
    { unique: true }
);

const DocumentMember = mongoose.model("DocumentMember", documentMemberSchema);

export default DocumentMember;