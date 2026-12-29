import logger from "../utils/logger.utils.js";
import initializePresence from "./presence.sockets.js";
import initializeYjs from "./yjs.sockets.js";

const initializeSockets = (io) => {
    initializePresence(io); // presence
    initializeYjs(io);      // synchronization

    logger.info("Socket.IO initialized");
    logger.info("Presence initialized");
    logger.info("Yjs synchronization initialized");
};

export default initializeSockets;