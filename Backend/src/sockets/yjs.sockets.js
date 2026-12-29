import * as Y from "yjs";
import jwt from "jsonwebtoken";
import { YSocketIO } from "y-socket.io/dist/server";

import { ACCESS_TOKEN_SECRET } from "../config/env.config.js";
import Document from "../models/document.models.js";
import DocumentMember from "../models/documentMember.models.js";
import logger from "../utils/logger.utils.js";
import { parseCookies } from "../utils/cookies.utils.js";

const initializeYjs = (io) => {
    const ysocketio = new YSocketIO(io);

    ysocketio.on("document-loaded", async (doc) => {
        try {
            const saved = await Document.findById(doc.name);

            if (saved?.document_data) {
                Y.applyUpdate(doc, saved.document_data);
                logger.info({ documentId: doc.name }, "Yjs document restored");
            }
        } catch (error) {
            logger.error({ err: error }, "Yjs document restoration failed");
        }
    });

    ysocketio.on("document-update", async (doc) => {
        try {
            await Document.findByIdAndUpdate(doc.name, {
                $set: {
                    document_data: Buffer.from(Y.encodeStateAsUpdate(doc)),
                    lastEditedAt: new Date()
                }
            });
        } catch (error) {
            logger.error({ err: error }, "Yjs persistence failed");
        }
    });

    ysocketio.initialize();

    //check authentication
    ysocketio.nsp.use(async (socket, next) => {
        try {
            const { accessToken } = parseCookies(socket.handshake.headers.cookie);
            const { _id } = jwt.verify(accessToken, ACCESS_TOKEN_SECRET);

            const membership = await DocumentMember.findOne({
                documentId: socket.nsp.name.split("|")[1],
                userId: _id
            });

            if (!membership) return next(new Error("Access denied"));
            // if (membership.role === "viewer") {
            //     // don't ask the viewer's browser for its changes
            //     const emit = socket.emit.bind(socket);
            //     socket.emit = (event, ...args) =>
            //         event === "sync-step-1" ? true : emit(event, ...args);

            //     // drop any edits the viewer sends
            //     socket.use(([event], nextPacket) => {
            //         if (event !== "sync-update") nextPacket();
            //     });
            // }

            next();
        } catch (error) {
            next(new Error("Authentication required"));
        }
    });
};

export default initializeYjs;