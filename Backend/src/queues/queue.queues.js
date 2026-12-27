import { Queue } from "bullmq";
import { bullmqConnection } from "../config/bullMq.config.js";




const defaultEmailOptions = {
    attempts: 3,

    backoff: {
        type: "exponential",
        delay: 2000
    },

    removeOnComplete: 100,
    removeOnFail: 500
};


export const pdfQueue = new Queue(
    "pdf-generation",
    {
        connection: bullmqConnection,
        defaultJobOptions: defaultEmailOptions
    }
);


export const invitationEmailQueue = new Queue(
    "invitation-email",
    {
        connection: bullmqConnection,
        defaultJobOptions: defaultEmailOptions
    }
);


export const otpEmailQueue = new Queue(
    "send-otp-email",
    {
        connection: bullmqConnection,
        defaultJobOptions: defaultEmailOptions
    }
);








export const passwordOtpEmailQueue = new Queue("password-token-email", {
    connection: bullmqConnection,
    defaultJobOptions: defaultEmailOptions
});

// import { Queue } from "bullmq";
// import { bullmqConnection } from "../../config/bullMq.config.js";

// export const invitationEmailQueue = new Queue(
//     "invitation-email",
//     {
//         connection: bullmqConnection,

//         defaultJobOptions: {
//             attempts: 3,

//             backoff: {
//                 type: "exponential",
//                 delay: 2000
//             },

//             removeOnComplete: 100,
//             removeOnFail: 500
//         }
//     }
// );