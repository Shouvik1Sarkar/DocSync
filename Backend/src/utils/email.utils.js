import nodemailer from "nodemailer";

import Mailgen from "mailgen";

import {
    SMTP_USER,
    SMTP_PASS,
    SMTP_HOST,
    SMTP_PORT,
} from "../../src/config/env.config.js";
import logger from "./logger.utils.js";

export async function send_email(options) {
    const mailGenerator = new Mailgen({
        theme: "default",
        product: {
            // Appears in header & footer of e-mails
            name: "Mailgen",
            link: "https://mailgen.js/",
            // Optional product logo
            // logo: 'https://mailgen.js/img/logo.png'
        },
    });
    const emailBody = mailGenerator.generate(options.mailGenContent);

    // Generate the plaintext version of the e-mail (for clients that do not support HTML)
    const emailText = mailGenerator.generatePlaintext(options.mailGenContent);

    // const transporter = nodemailer.createTransport({
    //     host: SMTP_HOST,
    //     port: SMTP_PORT,
    //     secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
    //     auth: {
    //         user: SMTP_USER,
    //         pass: SMTP_PASS,
    //     },
    // });
    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: false,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    })

    try {
        const info = await transporter.sendMail({
            from: "smtp.example.com", // sender address
            to: options.email, // list of recipients
            subject: options.subject, // subject line
            text: emailText, // plain text body
            html: emailBody, // HTML body
        });
        // console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        // console.log(
        //     { preiwUrl: nodemailer.getTestMessageUrl(info) },
        //     "Preview URL: %s",
        // );

        logger.info({ info: nodemailer.getTestMessageUrl(info) }, "Preview URL: %s")
        logger.info((
            { preiwUrl: nodemailer.getTestMessageUrl(info) },
            "Preview URL: %s"
        ));

    } catch (error) {
        // console.error("Error while sending mail:", err);
        // console.log(error, "Error while sending mail:");
        logger.error({ err: error }, "Error while sending mail:");
        throw error;
    }
}

export const send_verification_otp = (userName, otp) => ({
    body: {
        name: userName,
        intro: "Welcome! Please verify your account to get started.",
        action: {
            instructions:
                "Enter this OTP to verify your account. It expires in 10 minutes:",
            button: {
                color: "#6C5CE7",
                text: `Copy OTP: ${otp}`,
                link: "#",
            },
        },
        outro: "If you didn't request this, please ignore this email.",
    },
});

export const send_invitation_email = (userName, sender, acceptUrl) => ({
    body: {
        name: userName,

        greeting: "Hey",
        signature: "Best regards",

        title: "You've been invited!",

        intro: [
            `You have received a collaboration invitation from ${sender}.`,
            "They would like you to join their workspace and collaborate together."
        ],

        action: {
            instructions: "Would you like to join the collaboration?",
            button: {
                color: "#22BC66",
                text: "Accept Invitation",
                link: acceptUrl
            }
        },

        outro: [
            "If you don't wish to participate, you can safely ignore this invitation.",
            "This invitation is intended only for you."
        ]
    }
});
// export const send_invitation_url = (userName, sender, url) => ({
//     body: {
//         name: userName,
//         intro: `Hey!, ${userName}, You are invited to join Collaborate by ${sender}`,
//         action: {
//             instructions: "Click this button to join.",
//             button: {
//                 color: "#22BC66",
//                 // text: `CLICK: ${url}`,
//                 text: "Accept Invitation",
//                 link: url,
//             },
//         },
//         outro: "Thanks.",
//     },
// });

export const send_forget_password_otp = (userName, otp) => ({
    body: {
        name: userName,
        intro: `Hey ${userName} Here is your OTP for forgetting password.`,
        action: {
            instructions:
                "Enter this OTP to verify your account. It expires in 10 minutes:",
            button: {
                color: "#22BC66",
                text: `OTP: ${otp}`,
                link: "#",
            },
        },
        outro: "If you didn't request this, please ignore this email.",
    },
});
