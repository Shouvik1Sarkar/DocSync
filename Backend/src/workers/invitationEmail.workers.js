import { Worker } from "bullmq";
// import { bullmqConnection } from "../../config/bullMq.config.js";
import { bullmqConnection } from "../config/bullMq.config.js";
import logger from "../utils/logger.utils.js";

// Your existing email utility
import { send_email, send_invitation_email } from "../utils/email.utils.js";

const invitationEmailWorker = new Worker(
    "invitation-email",

    async (job) => {
        logger.info(
            { jobId: job.id },
            "Processing invitation email job"
        );

        const { email, sender, acceptUrl, userName } = job.data;
        //         userName
        // sender
        // acceptUrl
        // email

        await send_email({
            email,
            subject: "You are invited to join document.",
            mailGenContent: send_invitation_email(userName, sender, acceptUrl)
        });

        // await send_invitation_email(
        //     email,
        //     userName,
        //     acceptUrl,
        //     // documentName
        // );

        logger.info(
            { jobId: job.id },
            "Invitation email sent successfully"
        );

        return {
            success: true,
            email
        };
    },

    {
        connection: bullmqConnection,
        concurrency: 5
    }
);

invitationEmailWorker.on("completed", (job, result) => {
    logger.info(
        { jobId: job.id, result },
        "Invitation email job completed"
    );
});

invitationEmailWorker.on("failed", (job, error) => {
    console.error("error", error)
    logger.error(
        { jobId: job?.id, error },
        "Invitation email job failed"
    );

});

export default invitationEmailWorker;