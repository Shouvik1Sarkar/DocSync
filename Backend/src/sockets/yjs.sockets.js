import * as Y from "yjs";
import { YSocketIO } from "y-socket.io/dist/server";

import Document from "../models/document.models.js";
import logger from "../utils/logger.utils.js";


const initializeYjs = (io) => {

    // Initialize Yjs synchronization
    const ysocketio = new YSocketIO(io);

    ysocketio.initialize();


    // Automatically persist Yjs updates
    ysocketio.on("document-update", async (doc, update) => {

        try {

            // Find the MongoDB document ID
            const entry = [...ysocketio.documents.entries()]
                .find(([roomName, value]) => value === doc);

            const documentId = entry?.[0];

            if (!documentId) {
                logger.error("Document room not found!");
                return;
            }


            // Encode current Yjs document state
            const state = Y.encodeStateAsUpdate(doc);


            // Save to MongoDB
            await Document.findByIdAndUpdate(documentId, {
                $set: {
                    document_data: Buffer.from(state),
                    lastEditedAt: new Date()
                }
            });

            // console.log(
            //     "Document automatically saved:",
            //     documentId
            // );

            logger.info({ documentId: documentId }, "Document automatically saved:")

        } catch (error) {

            // console.error("Yjs persistence failed:", error);
            logger.error({ err: error }, "Yjs persistence failed:")

        }

    });

};

export default initializeYjs;