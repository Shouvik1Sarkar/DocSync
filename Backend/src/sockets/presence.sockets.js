import jwt from "jsonwebtoken";

import { ACCESS_TOKEN_SECRET } from "../config/env.config.js";

import User from "../models/user.models.js";
import DocumentMember from "../models/documentMember.models.js";
import logger from "../utils/logger.utils.js";


// Parse cookies from handshake
function parseCookies(cookieHeader = "") {
    return Object.fromEntries(
        cookieHeader.split(";").filter(Boolean).map((item) => {
            const [name, ...value] = item.trim().split("=");

            return [
                name,
                decodeURIComponent(value.join("="))
            ];
        })
    );
}

let presenceNamespace = null;

export const broadcastDocumentMembers = async (docId) => {
    try {
        const members = await DocumentMember.find({
            documentId: docId
        }).populate("userId", "fullName username email");

        presenceNamespace.to(`presence:${docId}`).emit(
            "document_members",
            members
        );

    } catch (error) {
        // console.error("Failed to broadcast document members:", error);
        logger.error({ err: error }, "Failed to broadcast document members:");
    }
};
const initializePresence = (io) => {

    // const presence = io.of("/presence");
    presenceNamespace = io.of("/presence");

    const documentUsers = new Map();


    // async function broadcastDocumentMembers(docId) {
    //     try {
    //         const members = await DocumentMember.find({
    //             documentId: docId
    //         })
    //             .populate("userId", "fullName username email");

    //         presenceNamespace.to(`presence:${docId}`).emit(
    //             "document_members",
    //             members
    //         );

    //     } catch (error) {
    //         console.error("Failed to broadcast document members:", error);
    //     }
    // }


    // SOCKET AUTHENTICATION

    presenceNamespace.use(async (socket, next) => {
        try {
            const cookies = parseCookies(
                socket.handshake.headers.cookie || ""
            );

            const accessToken = cookies.accessToken;

            if (!accessToken) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                accessToken,
                ACCESS_TOKEN_SECRET
            );

            const user = await User.findById(decoded._id)
                .select("-password -refreshToken");

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = user;

            next();

        } catch (error) {
            // console.error("Presence authentication error:", error);
            logger.error({ err: error }, "Presence authentication error:");

            next(new Error("Invalid or expired session"));
        }
    });


    // REMOVE USER FROM DOCUMENT

    async function removeUserFromDocument(socket, docId) {

        const userId = socket.user._id.toString();

        const users = documentUsers.get(docId);

        if (!users) return;

        const userEntry = users.get(userId);

        if (userEntry) {

            userEntry.socketIds.delete(socket.id);

            // Remove user only when their last tab leaves
            if (userEntry.socketIds.size === 0) {
                users.delete(userId);
            }
        }

        if (users.size === 0) {
            documentUsers.delete(docId);
        }

        socket.data.documentIds.delete(docId);

        await socket.leave(`presence:${docId}`);

        // Notify remaining users
        const connectedUsers = [...users.values()].map(
            entry => entry.user
        );

        presenceNamespace.to(`presence:${docId}`).emit(
            "document_users",
            connectedUsers
        );
    }


    // CONNECTION

    presenceNamespace.on("connection", (socket) => {

        // console.log(
        //     "User connected to presence:",
        //     socket.user._id
        // );

        logger.info(
            { userId: socket.user._id },
            "User connected to presence."
        );

        socket.data.documentIds = new Set();


        // JOIN DOCUMENT

        socket.on("join_document_presence", async ({ docId } = {}) => {

            try {

                if (!docId || socket.data.documentIds.has(docId)) {
                    return;
                }

                // Verify document membership
                const membership = await DocumentMember.findOne({
                    documentId: docId,
                    userId: socket.user._id
                });

                if (!membership) {
                    socket.emit("presence_error", {
                        message: "You don't have access to this document."
                    });

                    return;
                }

                const roomName = `presence:${docId}`;

                await socket.join(roomName);

                socket.data.documentIds.add(docId);


                // Create document tracking
                if (!documentUsers.has(docId)) {
                    documentUsers.set(docId, new Map());
                }

                const users = documentUsers.get(docId);

                const userId = socket.user._id.toString();


                if (!users.has(userId)) {

                    users.set(userId, {
                        user: {
                            _id: userId,
                            fullName: socket.user.fullName,
                            username: socket.user.username
                        },
                        socketIds: new Set()
                    });
                }


                users.get(userId).socketIds.add(socket.id);


                // Broadcast currently connected document users
                const connectedUsers = [...users.values()].map(
                    entry => entry.user
                );

                presenceNamespace.to(roomName).emit(
                    "document_users",
                    connectedUsers
                );
                await broadcastDocumentMembers(docId);

            } catch (error) {

                // console.error("Document presence join failed:", error);
                logger.error({ err: error }, "Document presence join failed:")

            }

        });


        // LEAVE DOCUMENT

        socket.on("leave_document_presence", async ({ docId } = {}) => {

            try {

                if (!docId || !socket.data.documentIds.has(docId)) {
                    return;
                }

                await removeUserFromDocument(socket, docId);

            } catch (error) {

                // console.error("Document presence leave failed:", error);
                logger.error({ err: error }, "Document presence leave failed:")

            }

        });


        // DISCONNECT

        socket.on("disconnect", async () => {

            const joinedDocuments = [
                ...socket.data.documentIds
            ];

            for (const docId of joinedDocuments) {
                await removeUserFromDocument(socket, docId);
            }

            // console.log(`${socket.user.username} disconnected`);
            logger.info({ username: socket.user.username }, "disconnected")

        });

    });

};

export default initializePresence;