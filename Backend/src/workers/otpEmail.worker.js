
import { Worker } from "bullmq";

import { bullmqConnection } from "../config/bullMq.config.js";

import logger from "../utils/logger.utils.js";

import {
    send_email,
    send_verification_otp
} from "../utils/email.utils.js";


const otpEmailWorker = new Worker(
    "send-otp-email",

    async (job) => {

        const { email, fullName, otp } = job.data;

        logger.info(
            { jobId: job.id },
            "Processing verification OTP email"
        );

        await send_email({
            email,
            subject: "Verify your email.",
            mailGenContent: send_verification_otp(fullName, otp)
        });

        logger.info(
            { jobId: job.id },
            "Verification OTP email sent"
        );

        return { success: true };

    },

    {
        connection: bullmqConnection,
        concurrency: 5
    }
);


otpEmailWorker.on("completed", (job) => {
    logger.info(
        { jobId: job.id },
        "OTP email job completed"
    );
});


otpEmailWorker.on("failed", (job, error) => {
    logger.error(
        { jobId: job?.id, error },
        "OTP email job failed"
    );
});


otpEmailWorker.on("error", (error) => {
    logger.error(error, "OTP worker error");
});


export default otpEmailWorker;
