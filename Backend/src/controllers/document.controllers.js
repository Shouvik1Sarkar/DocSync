import Document from "../models/document.models.js";
import DocumentMember from "../models/documentMember.models.js";
import DocumentVersion from "../models/documentVersion.models.js";
import User from "../models/user.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

import mongoose, { get } from "mongoose";
import { send_email, send_invitation_email } from "../utils/email.utils.js";


import crypto from "crypto";
import { DocumentInvitation } from "../models/documentInvitation.models.js";

import { broadcastDocumentMembers } from "../sockets/presence.sockets.js";
import logger from "../utils/logger.utils.js";
import { invitationEmailQueue } from "../queues/queue.queues.js";


export const createDocument = asyncHandler(async (req, res) => {

    const user = req.user;
    if (!user) {

        throw new ApiError(401, "User not logged In")
    }
    const { document_name, description } = req.body;

    const session = await mongoose.startSession();

    let document;

    try {

        await session.withTransaction(async () => {



            // 2. Create Document
            [document] = await Document.create(
                [{
                    document_name,
                    createdBy: user._id,
                    description,
                    // document_data: initialState
                }],
                { session }
            );

            // 3. Create DocumentMember
            await DocumentMember.create(
                [{
                    documentId: document._id,
                    userId: user._id,
                    role: "owner"
                }],
                { session }
            );

            // 4. Create initial DocumentVersion
            await DocumentVersion.create(
                [{
                    documentId: document._id,
                    createdBy: user._id,
                    version: 1,
                    // content: initialState
                }],
                { session }
            );

        });

    } finally {
        await session.endSession();
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            { document },
            `Document ${document.document_name} created successfully`
        )
    );

});
/**All the docs created by me. */

export const getAllDocumentsCreatedByUser = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {

        throw new ApiError(401, "User not logged In")
    }

    const getAllDocs = await Document.find({
        createdBy: user._id,
        isDeleted: false
    }).populate("createdBy", "fullName username email")

    return res.status(200).json(new ApiResponse(200, getAllDocs, "All docs of a user."))

})

// All the docs I am a member of be that owner, editor, viewer

export const getAllMembershipDocuments = asyncHandler(async (req, res) => {
    const user = req.user;

    const getAllDocMember = await DocumentMember.find({
        userId: user._id
    })


    logger.info({ getAllDocMember }, "----------> ")

    // console.log(getAllDocMember)
    const docIds = getAllDocMember.map(
        (member) => member.documentId
    );

    const getAllDocs = await Document.find({
        _id: { $in: docIds },
        isDeleted: false
    }).populate("members")
        .populate("versions");






    return res.status(200).json(new ApiResponse(200, getAllDocs, "All docs of a user."))

})

export const getDocumentById = asyncHandler(async (req, res) => {
    const user = req.user
    const { doc_id } = req.params

    const document = await Document.findById(doc_id)
    if (!document || document.isDeleted) {
        throw new ApiError(404, "Not found.")
    }

    const document_member = await DocumentMember.findOne({
        userId: user._id,
        documentId: doc_id
    })
    if (!document_member) {
        throw new ApiError(404, "You do not have access to this document")
    }

    // const responseData = {
    //     ...document.toObject(),
    //     document_data: document.document_data?.toString("utf-8") || ""
    // };

    const responseData = {
        ...document.toObject(),
        document_data: document.document_data
            ? document.document_data.toString("base64")
            : null
    };

    const documentMembers = await DocumentMember.find({
        documentId: doc_id,

    }).populate("userId", "fullName ")

    if (!documentMembers) {
        throw new ApiError(404, "document members not found.")
    }

    return res.status(200).json(new ApiResponse(200, { responseData, documentMembers }, "All documents"))
})

/** Update Document Title and Description */
// export const updateDocument = asyncHandler(async (req, res) => {

//     const user = req.user

//     if (!user) {
//         throw new ApiError(400, "User not Logged In.")
//     }

//     const { doc_id } = req.params

//     if (!doc_id) {
//         throw new ApiError(400, "Doc Id is required.")
//     }


//     const membership = await DocumentMember.findOne({
//         documentId: doc_id,
//         userId: user._id
//     });

//     if (!membership || membership.role === "viewer") {
//         throw new ApiError(403, "You don't have permission to update this document.");
//     }

//     const { title, description } = req.body


//     if (!title && !description) {
//         throw new ApiError(400, "Missing credentials.")
//     }

//     const docs = await Document.findOne(
//         {
//             _id: doc_id,
//             isDeleted: false
//         },


//     );
//     if (!docs) {
//         throw new ApiError(404, "Docs not found.")
//     }

//     if (docs.document_name == title && docs.description == description) {
//         return res.status(200).json(new ApiResponse(200, docs, "Remained same."))

//     }

//     const updatedDocs = await Document.findOneAndUpdate(
//         {
//             _id: doc_id,
//             isDeleted: false
//         },
//         {
//             $set: {
//                 ...(title !== undefined && { document_name: title }),
//                 ...(description !== undefined && { description })
//             }
//         },
//         {
//             new: true,
//             runValidators: true
//         }
//     );

//     if (!updatedDocs) {
//         throw new ApiError(400, "Document failed to be updated.")
//     }

//     const responseData = {
//         ...updatedDocs.toObject(),
//         document_data: updatedDocs.document_data?.toString("utf-8") || ""
//     };

//     return res.status(200).json(new ApiResponse(200, responseData, "Document updated."))

// })

export const updateDocument = asyncHandler(async (req, res) => {

    const user = req.user

    if (!user) {
        throw new ApiError(400, "User not Logged In.")
    }

    const { doc_id } = req.params

    if (!doc_id) {
        throw new ApiError(400, "Doc Id is required.")
    }


    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role === "viewer") {
        throw new ApiError(403, "You don't have permission to update this document.");
    }

    const { document_name, description } = req.body


    if (!document_name && !description) {
        throw new ApiError(400, "Missing credentials.")
    }

    const docs = await Document.findOne(
        {
            _id: doc_id,
            isDeleted: false
        },


    );
    if (!docs) {
        throw new ApiError(404, "Docs not found.")
    }

    if (docs.document_name == document_name && docs.description == description) {
        return res.status(200).json(new ApiResponse(200, docs, "Remained same."))

    }

    const updatedDocs = await Document.findOneAndUpdate(
        {
            _id: doc_id,
            isDeleted: false
        },
        {
            $set: {
                ...(document_name !== undefined && { document_name: document_name }),
                ...(description !== undefined && { description })
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedDocs) {
        throw new ApiError(400, "Document failed to be updated.")
    }

    const responseData = {
        ...updatedDocs.toObject(),
        document_data: updatedDocs.document_data?.toString("utf-8") || ""
    };

    return res.status(200).json(new ApiResponse(200, responseData, "Document updated."))

})

export const permanentlyDeleteDocument = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can permanently delete this document.");
    }

    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            const document = await Document.findByIdAndDelete(
                doc_id,
                { session }
            );

            if (!document) {
                throw new ApiError(404, "Document not found.");
            }

            await DocumentVersion.deleteMany(
                { documentId: doc_id },
                { session }
            );

            await DocumentMember.deleteMany(
                { documentId: doc_id },
                { session }
            );

        });

    } finally {
        await session.endSession();
    }

    return res.status(200).json(
        new ApiResponse(200, null, "Document permanently deleted.")
    );

});

export const softDelete = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can delete this document.");
    }

    const softdel = await Document.findOneAndUpdate(
        {
            _id: doc_id,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                deleted_at: new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                })
            }
        },
        {
            new: true
        });

    if (!softdel) {
        throw new ApiError(404, "Document not found or already deleted.");
    }

    return res.status(200).json(new ApiResponse(200, null, "Document deleted."))
})

export const allSoftDeleted = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const getAllDocs = await Document.find({
        createdBy: user._id,
        isDeleted: true
    }).populate("createdBy", "fullName username email");


    return res.status(200).json(new ApiResponse(200, getAllDocs, "All soft deleted documents found."))

})

export const recover_doc = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can recover this document.");
    }

    const recover = await Document.findOneAndUpdate(
        {
            _id: doc_id,
            isDeleted: true
        },
        {
            $set: { isDeleted: false }
        },
        {
            new: true
        })
    if (!recover) {
        throw new ApiError(404, "Document not found or is not in trash.");
    }

    return res.status(200).json(new ApiResponse(200, recover, "Document recovered successfully."))
})




// export const renameDocument = asyncHandler(async (req, res) => {
//     const user = req.user

// })



export const duplicateDocument = asyncHandler(async (req, res) => {


    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can permanently delete this document.");
    }
    const originalDocument = await Document.findOne({
        _id: doc_id,
        isDeleted: false
    });

    if (!originalDocument) {
        throw new ApiError(404, "Document not found.");
    }

    const session = await mongoose.startSession();

    let updateDocument;

    try {

        await session.withTransaction(async () => {

            // 1. Duplicate document and its current content
            [updateDocument] = await Document.create(
                [{
                    document_name: `${originalDocument.document_name} (Copy)`,
                    description: originalDocument.description,
                    document_data: originalDocument.document_data,
                    createdBy: user._id,
                    lastEditedBy: null,
                    lastEditedAt: new Date()
                }],
                { session }
            );

            // 2. Add duplicating user as owner
            await DocumentMember.create(
                [{
                    documentId: updateDocument._id,
                    userId: user._id,
                    role: "owner"
                }],
                { session }
            );
            // version 
            await DocumentVersion.create(
                [{

                    userId: user._id,
                    role: "owner",

                    documentId: updateDocument._id,
                    version: 1,
                    createdBy: originalDocument.createdBy,
                    content: originalDocument.document_data
                }],
                { session }
            );

        });

    } finally {
        await session.endSession();
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            updateDocument,
            "Document duplicated successfully."
        )
    );

})

// export const addCollaborator = asyncHandler(async (req, res) => {
//     const user = req.user;

//     if (!user) {
//         throw new ApiError(401, "User not logged in.");
//     }

//     const { doc_id } = req.params;

//     // const { collaboratorId, role } = req.body;
//     const { email, role } = req.body;

//     /** check if document exists or not. */
//     const originalDocument = await Document.findOne({
//         _id: doc_id,
//         isDeleted: false
//     });

//     if (!originalDocument) {
//         throw new ApiError(404, "Document not found.");
//     }

//     /** check roles **/

//     if (!["editor", "viewer"].includes(role)) {
//         throw new ApiError(400, "Invalid collaborator role.");
//     }

//     /**Find user */

//     const collaborator = await User.findOne({
//         email
//     })
//     // console.log("===> ", collaborEmail);

//     /** Check collaborator exists or not **/

//     // const collaborator = await User.findById(collaboratorId);

//     if (!collaborator) {
//         throw new ApiError(404, "User not found.");
//     }
//     const collaboratorId = collaborator._id;


//     /** Validate IDs **/

//     if (!mongoose.isValidObjectId(collaboratorId)) {
//         throw new ApiError(400, "Invalid collaborator ID.");
//     }



//     if (!mongoose.isValidObjectId(doc_id)) {
//         throw new ApiError(400, "Invalid document ID.");
//     }

//     /** Check your membership **/
//     const membership = await DocumentMember.findOne({
//         documentId: doc_id,
//         userId: user._id
//     });
//     if (!membership || membership.role !== "owner") {
//         throw new ApiError(403, "Only the owner can add collaborators.");
//     }

//     /** Prevent adding yourself **/

//     if (user._id.toString() === collaboratorId.toString()) {
//         throw new ApiError(400, "You are already the document owner.");
//     }




//     //** Check if collaborator already exists or not. **/
//     const existingMembership = await DocumentMember.findOne({
//         documentId: doc_id,
//         userId: collaboratorId
//     });

//     if (existingMembership) {
//         throw new ApiError(409, "Collaborator already exists.");
//     }



//     /* ccreate  member*/
//     const created_member = await DocumentMember.create(
//         {
//             documentId: doc_id,
//             userId: collaboratorId,
//             role
//         }
//     )

//     if (!created_member) {
//         throw new ApiError(500, "Failed to add collaborator.")
//     }

//     // to test 
//     const allMembers = await DocumentMember.find({
//         documentId: doc_id
//     })

//     console.log(allMembers)
//     // (((((())))))
//     return res.status(201).json(new ApiResponse(201, created_member, "collaborator added."))
// })

export const inviteSpecificCollaborator = asyncHandler(async (req, res) => {

    const user = req.user;
    const { doc_id } = req.params;
    const { email, role } = req.body;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    if (!["editor", "viewer"].includes(role)) {
        throw new ApiError(400, "Invalid collaborator role.");
    }

    // Check document
    const document = await Document.findOne({
        _id: doc_id,
        isDeleted: false
    });

    if (!document) {
        throw new ApiError(404, "Document not found.");
    }

    // Check owner
    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id,
        role: "owner"
    });

    if (!membership) {
        throw new ApiError(403, "Only the owner can invite collaborators.");
    }

    // Find invited user
    const collaborator = await User.findOne({
        email: email.trim().toLowerCase()
    });

    if (!collaborator) {
        throw new ApiError(404, "User not found.");
    }

    if (user._id.toString() === collaborator._id.toString()) {
        throw new ApiError(400, "You are already the document owner.");
    }

    // Check existing membership
    const existingMembership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: collaborator._id
    });

    if (existingMembership) {
        throw new ApiError(409, "Collaborator already exists.");
    }

    // Check pending invitation
    const existingInvitation = await DocumentInvitation.findOne({
        documentId: doc_id,
        invitedUser: collaborator._id,
        status: "pending",
        expiresAt: { $gt: new Date() }
    });

    if (existingInvitation) {
        throw new ApiError(409, "An invitation is already pending.");
    }

    // Generate invitation token
    const token = crypto.randomBytes(32).toString("hex");

    // console.log("TOKEN", token)
    // logger.info({ token }, "TOKEN")

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // Create invitation
    const invitation = await DocumentInvitation.create({
        documentId: doc_id,
        invitedBy: user._id,
        invitedUser: collaborator._id,
        role,
        tokenHash,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });

    // Frontend invitation URL
    const invitationUrl =
        `http://localhost:5173/invitations/${token}`;

    try {

        // await send_email({
        //     email: collaborator.email,
        //     subject: "You've been invited to collaborate!",
        //     mailGenContent: send_invitation_email(
        //         collaborator.username,
        //         user.username,
        //         invitationUrl
        //     )
        // });

        await invitationEmailQueue
            .add(
                "invitation-email",
                {
                    userName: collaborator.username,
                    sender: user.username,
                    acceptUrl: invitationUrl,
                    email: collaborator.email,
                    // fullName: user.username,
                    // invitationUrl
                }
            );

    } catch (error) {

        await DocumentInvitation.findByIdAndDelete(invitation._id);

        throw new ApiError(500, "Failed to send invitation email.");
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            null,
            "Invitation sent successfully."
        )
    );
});

export const respondToInvitation = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { token, decision } = req.body;

    if (!["accept", "reject"].includes(decision)) {
        throw new ApiError(400, "Invalid invitation decision.");
    }

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
        throw new ApiError(400, "Invalid invitation token.");
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const invitation = await DocumentInvitation.findOne({
        tokenHash
    });

    if (!invitation) {
        throw new ApiError(404, "Invitation not found.");
    }

    // Ensure the invitation belongs to the logged-in user
    if (invitation.invitedUser.toString() !== user._id.toString()) {
        throw new ApiError(403, "This invitation does not belong to you.");
    }

    if (invitation.status !== "pending") {
        throw new ApiError(409, "This invitation has already been processed.");
    }

    if (invitation.expiresAt <= new Date()) {

        await DocumentInvitation.updateOne(
            { _id: invitation._id, status: "pending" },
            { $set: { status: "expired" } }
        );

        throw new ApiError(410, "Invitation has expired.");
    }

    // Reject invitation
    if (decision === "reject") {

        await DocumentInvitation.updateOne(
            { _id: invitation._id, status: "pending" },
            { $set: { status: "rejected" } }
        );

        return res.status(200).json(
            new ApiResponse(200, null, "Invitation rejected.")
        );
    }

    // Accept invitation
    const document = await Document.findOne({
        _id: invitation.documentId,
        isDeleted: false
    });

    if (!document) {
        throw new ApiError(404, "Document no longer exists.");
    }

    // Membership creation and invitation update should be atomic
    const session = await mongoose.startSession();

    try {

        await session.withTransaction(async () => {

            const updatedInvitation =
                await DocumentInvitation.findOneAndUpdate(
                    {
                        _id: invitation._id,
                        invitedUser: user._id,
                        status: "pending",
                        expiresAt: { $gt: new Date() }
                    },
                    {
                        $set: { status: "accepted" }
                    },
                    {
                        new: true,
                        session
                    }
                );

            if (!updatedInvitation) {
                throw new ApiError(
                    409,
                    "Invitation is no longer available."
                );
            }

            await DocumentMember.create([{
                documentId: invitation.documentId,
                userId: user._id,
                role: invitation.role
            }], { session });

        });

    } finally {
        await session.endSession();
    }

    // Broadcast AFTER the transaction has committed
    await broadcastDocumentMembers(invitation.documentId);

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Invitation accepted. You are now a collaborator."
        )
    );
});


export const getDocumentCollaborators = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership) {
        throw new ApiError(403, "not applicable.");
    }
    const members = await DocumentMember.find({ documentId: doc_id }).populate({
        path: "userId",
        select: "fullName username email"
    });

    return res.status(200).json(new ApiResponse(200, members, "This is it."))

})

/** goal thill here. */

export const removeCollaborator = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id, collaboratorId } = req.params;
    // const { } = req.body;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    if (!mongoose.isValidObjectId(collaboratorId)) {
        throw new ApiError(400, "Invalid collaborator ID.");
    }

    /* Check document */
    const originalDocument = await Document.findOne({
        _id: doc_id,
        isDeleted: false
    });

    if (!originalDocument) {
        throw new ApiError(404, "Document not found.");
    }

    /** Check owner permission */
    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can remove collaborators.");
    }

    /* Find collaborator */
    const collaboratorMember = await DocumentMember.findOne({
        documentId: doc_id,
        userId: collaboratorId
    });

    console.log("collaborator-", collaboratorMember)

    if (!collaboratorMember) {
        throw new ApiError(404, "Collaborator is not a member.");
    }

    if (collaboratorMember.role === "owner") {
        throw new ApiError(400, "Cannot remove the document owner.");
    }

    // Remove collaborator
    await DocumentMember.findByIdAndDelete(collaboratorMember._id);

    return res.status(200).json(
        new ApiResponse(200, null, "Collaborator removed successfully.")
    );

});

export const updateCollaboratorRole = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;
    const { collaboratorId, role } = req.body;

    if (!["editor", "viewer"].includes(role)) {
        throw new ApiError(400, "Invalid collaborator role.");
    }

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    if (!mongoose.isValidObjectId(collaboratorId)) {
        throw new ApiError(400, "Invalid collaborator ID.");
    }

    /** Make sure you're not removing the owner himself */

    if (user._id.toString() === collaboratorId.toString()) {
        throw new ApiError(400, "You cannot change your own role.");
    }

    /* Check document */
    const originalDocument = await Document.findOne({
        _id: doc_id,
        isDeleted: false
    });

    if (!originalDocument) {
        throw new ApiError(404, "Document not found.");
    }

    /** Check owner permission */
    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || membership.role !== "owner") {
        throw new ApiError(403, "Only the owner can update collaborator roles.");
    }

    /* Find collaborator */
    const collaboratorMember = await DocumentMember.findOne({
        documentId: doc_id,
        userId: collaboratorId
    });

    if (!collaboratorMember) {
        throw new ApiError(404, "Collaborator is not a member.");
    }

    if (collaboratorMember.role === "owner") {
        throw new ApiError(400, "Cannot change the owner's role.");
    }

    // if (collaboratorMember.role === role) {
    //     throw new ApiError(400, "Collaborator already has this role.");
    // }

    const collaborator_role = await DocumentMember.findOneAndUpdate(
        {
            documentId: doc_id,
            userId: collaboratorId
        },
        {
            $set: { role }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!collaborator_role) {
        throw new ApiError(400, "failed to update role")
    }
    return res.status(200).json(new ApiResponse(200, collaborator_role, "role updated"))


})

/** till here */

// export const leaveDocument = asyncHandler(async (req, res) => {
//     const user = req.user;

//     if (!user) {
//         throw new ApiError(401, "User not logged in.");
//     }

//     const { doc_id } = req.params;

//     if (!mongoose.isValidObjectId(doc_id)) {
//         throw new ApiError(400, "Invalid document ID.");
//     }

//     const document = await Document.findById(doc_id);

//     if (!document) {
//         throw new ApiError(404, "Document not found.");
//     }

//     const membership = await DocumentMember.findOne({
//         documentId: doc_id,
//         userId: user._id
//     });

//     if (!membership) {
//         throw new ApiError(404, "You are not a member of this document.");
//     }

//     if (membership.role === "owner") {
//         throw new ApiError(403, "Owner cannot leave the document.");
//     }

//     await DocumentMember.findByIdAndDelete(membership._id);

//     return res.status(200).json(
//         new ApiResponse(200, null, "You left the document successfully.")
//     );
// });


export const leaveDocument = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;

    if (!mongoose.isValidObjectId(doc_id)) {
        throw new ApiError(400, "Invalid document ID.");
    }

    const document = await Document.findById(doc_id);

    if (!document) {
        throw new ApiError(404, "Document not found.");
    }

    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership) {
        throw new ApiError(404, "You are not a member of this document.");
    }

    if (membership.role === "owner") {
        throw new ApiError(403, "Owner cannot leave the document.");
    }

    // Remove membership from database
    await DocumentMember.findByIdAndDelete(membership._id);

    // Broadcast updated members list to everyone in the document
    await broadcastDocumentMembers(doc_id);

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "You left the document successfully."
        )
    );

});


export const saveDocument = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.");
    }

    const { doc_id } = req.params;
    const { content } = req.body;

    if (!doc_id) {
        throw new ApiError(400, "Document ID is required.");
    }

    if (typeof content !== "string") {
        throw new ApiError(400, "Valid document content is required.");
    }

    // 1. Check document
    const document = await Document.findOne({
        _id: doc_id,
        isDeleted: false
    });

    if (!document) {
        throw new ApiError(404, "Document not found.");
    }

    // 2. Check permissions
    const membership = await DocumentMember.findOne({
        documentId: doc_id,
        userId: user._id
    });

    if (!membership || !["owner", "editor"].includes(membership.role)) {
        throw new ApiError(403, "You cannot edit this document.");
    }

    const session = await mongoose.startSession();

    let savedDocument;

    try {

        await session.withTransaction(async () => {

            // 3. Get latest version
            const latestVersion = await DocumentVersion.findOne({
                documentId: doc_id
            })
                .sort({ version: -1 })
                .session(session);

            const nextVersion = latestVersion
                ? latestVersion.version + 1
                : 1;

            // 4. Update document
            savedDocument = await Document.findByIdAndUpdate(
                doc_id,
                {
                    $set: {
                        document_data: content,
                        lastEditedBy: user._id,
                        lastEditedAt: new Date()
                    }
                },
                {
                    new: true,
                    session
                }
            );

            // 5. Create version snapshot
            await DocumentVersion.create(
                [{
                    documentId: doc_id,
                    createdBy: user._id,
                    version: nextVersion,
                    content
                }],
                { session }
            );

        });

    } finally {
        await session.endSession();
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            savedDocument,
            "Document saved successfully."
        )
    );

});



// export const getDocumentHistory = asyncHandler(async (req, res) => {
//     const user = req.user

// })
// export const restoreDocumentVersion = asyncHandler(async (req, res) => {
//     const user = req.user

// })