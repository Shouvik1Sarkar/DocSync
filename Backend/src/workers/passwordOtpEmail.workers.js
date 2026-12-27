
import { Worker } from "bullmq";

import { bullmqConnection } from "../config/bullMq.config.js";

import logger from "../utils/logger.utils.js";

import {
    send_email,
    send_forget_password_otp
} from "../utils/email.utils.js";


const passwordOtpEmailWorker = new Worker(
    "password-token-email",

    async (job) => {

        const { email, fullName, otp } = job.data;

        logger.info(
            { jobId: job.id },
            "Processing password reset OTP email"
        );

        await send_email({
            email,
            subject: "Reset your password.",
            mailGenContent: send_forget_password_otp(fullName, otp)
        });

        logger.info(
            { jobId: job.id },
            "Password reset OTP email sent"
        );

        return { success: true };

    },

    {
        connection: bullmqConnection,
        concurrency: 5
    }
);


passwordOtpEmailWorker.on("completed", (job) => {
    logger.info(
        { jobId: job.id },
        "Password reset email job completed"
    );
});


passwordOtpEmailWorker.on("failed", (job, error) => {
    logger.error(
        { jobId: job?.id, error },
        "Password reset email job failed"
    );
});


passwordOtpEmailWorker.on("error", (error) => {
    logger.error(error, "Password reset worker error");
});


export default passwordOtpEmailWorker;
