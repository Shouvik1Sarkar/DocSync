import mongoose from "mongoose";
const documentVersionSchema = new mongoose.Schema({
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    version: {
        type: Number,
        required: true
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    content: {
        type: Buffer,
        // required: true
    }

}, {
    timestamps: true
});
documentVersionSchema.index(
    { documentId: 1, version: 1 },
    { unique: true }
);
const DocumentVersion = mongoose.model("DocumentVersion", documentVersionSchema);

export default DocumentVersion;