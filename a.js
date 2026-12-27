import { createServer } from "http";

import app from "./src/app.js";

import connectDB from "./src/connect/db.js";

// import httpLogger from "./src/middleware/logger.middleware.js";
import { requestLogger } from "./src/middleware/logger.middleware.js";

import {
    MONGO_URI,
    PORT
} from "./src/config/env.config.js";

import globalError from "./src/middleware/globalError.middleware.js";

import configureSocket from "./src/config/socket.config.js";
import initializeSockets from "./src/sockets/index.js";
import logger from "./src/utils/logger.utils.js";


const port = PORT ?? 3000;


// Create HTTP server
const httpServer = createServer(app);


// Configure Socket.IO
const io = configureSocket(httpServer);


// Initialize socket features
initializeSockets(io);

app.use(requestLogger);

logger.info("Logger isworking")


// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        message: "Good Health."
    });
});


// Global error handler
app.use(globalError);




// Connect database
await connectDB(MONGO_URI);


// Start server
httpServer.listen(port, () => {

    // console.log(`Server running on port ${port}`);
    logger.info({ port }, "Server running on port ")

});