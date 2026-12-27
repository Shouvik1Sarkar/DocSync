import { otpEmailQueue } from "./queue.queues.js";

try {
    await otpEmailQueue.obliterate({ force: true });

    console.log("✅ OTP queue completely cleared");

    await otpEmailQueue.close();
    process.exit(0);
} catch (error) {
    console.error("Failed to clear queue:", error);
    process.exit(1);
}