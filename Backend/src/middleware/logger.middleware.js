import logger from "../utils/logger.utils.js";

export const requestLogger = (req, res, next) => {
    const start = Date.now();

    res.on("finish", () => {
        const responseTime = Date.now() - start;

        logger.info(
            {
                method: req.method,
                url: req.originalUrl,
                statusCode: res.statusCode,
                responseTime: `${responseTime}ms`, // this will differ from postman and that is ok
                userId: req.user?._id?.toString() || null,
                ip: req.ip,
            },
            "HTTP request",
        );
        // logger.info(
        //   {
        //     user: req.user.toString() || null,
        //     action: "DOCUMENT_DELETED",
        //     document: "document123",
        //     createdAt: "...",
        //   },
        //   "HTTP request",
        // );
    });

    next();
};