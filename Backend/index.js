
import { createServer } from "http";
import mongoose from "mongoose";

import app from "./src/app.js";
import connectDB from "./src/connect/db.js";

import {
    MONGO_URI,
    PORT
} from "./src/config/env.config.js";

import {
    connectRedis,
    disConnectRedis
} from "./src/config/redis.config.js";

import configureSocket from "./src/config/socket.config.js";
import initializeSockets from "./src/sockets/index.js";

import logger from "./src/utils/logger.utils.js";


import invitationEmailWorker from "./src/workers/invitationEmail.workers.js";
import otpEmailWorker from "./src/workers/otpEmail.worker.js";
import passwordOtpEmailWorker from "./src/workers/passwordOtpEmail.workers.js";
import globalError from "./src/middleware/globalError.middleware.js";
// import passwordOtpEmail


const port = PORT ?? 3000;

let httpServer;
let io;
let workers = [];


// ========================================
// Application Startup
// ========================================

const startServer = async () => {

    try {

        // 1. Connect MongoDB
        await connectDB(MONGO_URI);

        logger.info("MongoDB connected successfully");


        // 2. Connect Redis Pub/Sub
        await connectRedis();


        // 3. Initialize BullMQ workers
        // const [
        //     invitationEmail,
        //     otpEmail,
        //     passwordOtpEmail,
        //     pdf
        // ] = await Promise.all([
        //     // import("./src/workers/invitationEmail.worker.js"),
        //     import("./src/workers/otpEmail.worker.js"),
        //     import("./src/workers/passwordOtpEmail.worker.js"),
        //     import("./src/workers/pdf.worker.js")
        // ]);

        workers = [
            invitationEmailWorker,
            otpEmailWorker,
            passwordOtpEmailWorker
        ];

        // Wait until workers are ready
        await Promise.all(
            workers.map(worker => worker.waitUntilReady())
        );

        logger.info("All BullMQ workers are ready");


        // 4. Create HTTP server
        httpServer = createServer(app);


        // 5. Configure Socket.IO
        io = configureSocket(httpServer);


        // 6. Initialize socket events
        initializeSockets(io);


        // 7. Health check
        app.get("/health", (req, res) => {
            res.status(200).json({
                message: "Good Health."
            });
        });
        app.use(globalError)

        // 8. Start HTTP server
        await new Promise((resolve, reject) => {

            httpServer.once("error", reject);

            httpServer.listen(port, resolve);

        });

        logger.info({ port }, "DocSync server started successfully");

    } catch (error) {

        logger.fatal(error, "Application startup failed");

        await shutdown();

        process.exit(1);

    }

};


// ========================================
// Graceful Shutdown
// ========================================

const shutdown = async () => {

    logger.info("Shutting down DocSync...");

    try {

        // 1. Stop accepting connections
        if (io) {
            await new Promise(resolve => io.close(resolve));
            logger.info("Socket.IO server closed");
        }

        // Close BullMQ workers
        await Promise.all(
            workers
                .filter(Boolean)
                .map(worker => worker.close())
        );

        logger.info("BullMQ workers closed");

        // 3. Disconnect Redis Pub/Sub
        await disConnectRedis();

        logger.info("Redis disconnected");

        // 4. Disconnect MongoDB
        await mongoose.disconnect();

        logger.info("MongoDB disconnected");

    } catch (error) {

        logger.error(error, "Error during shutdown");

    }

};


// ========================================
// Process Events
// ========================================

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);


// ========================================
// Start Application
// ========================================

await startServer();
