import { createClient } from "redis";
// import logger from "../src/utils/logger.utils.js";
import logger from "../utils/logger.utils.js";

export const createRedis = createClient({
    // url: "redis://localhost:6380",
    url: "redis://localhost:6379",
});

/********************************************/
/*           Publisher Subscriber           */
/********************************************/

createRedis.on("error", (err) => {
    logger.error(err, "create redis error.");
});

export const publisher = createRedis;
export const subscriber = createRedis.duplicate();

/*********************************************/
/*               Pub Sub Error               */
/*********************************************/

publisher.on("error", (err) => {
    logger.error(err, "Publisher Error.");
});

subscriber.on("error", (err) => {
    logger.error(err, "Subscriber Error.");
});

/*********************************************/
/*              Pub Sub Connect              */
/*********************************************/

export const connectRedis = async () => {
    if (!createRedis.isOpen) {
        await createRedis.connect();
        logger.info("Redis connected");
    }

    // if (!publisher.isOpen) {
    //   await publisher.connect();
    //   logger.info("Redis publisher connected");
    // }

    if (!subscriber.isOpen) {
        await subscriber.connect();
        logger.info("Redis subscriber connected");
    }
};

/**********************************************/
/*             Pub Sub Disconnect             */
/**********************************************/

export const disConnectRedis = async () => {
    if (createRedis.isOpen) {
        logger.info("(xxxxxxxxxxxxxxxxxxxx)");
        await createRedis.quit();
        logger.info("Redis disConnect");
    }

    if (subscriber.isOpen) {
        await subscriber.quit();
    }

    // if (publisher.isOpen) {
    //   await publisher.quit();
    // }
};

/********************************************/
/*            Pub Sub User Event            */
/********************************************/

export const publisherUserEvent = async (event) => {
    await publisher.publish("user-event", JSON.stringify(event));
};

export const subscriberUserEvent = async (callback) => {
    await subscriber.subscribe("user-event", callback);
};