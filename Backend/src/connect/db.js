import mongoose from "mongoose";
import logger from "../utils/logger.utils.js";

async function connectDB(url) {
    try {
        const connection = await mongoose.connect(url)

        // console.log("CONNECTED host:", connection.connection.host);
        // console.log("name:", connection.connection.name)
        // console.log("MongoDB successfully connected.");



        // logger.info({ host: connection.connection.host }, "CONNECTED host:xxxxxxxxxx")
        // logger.info({ name_: connection.connection.name }, "name: ")
        logger.info(("MongoDB successfully connected."))

    } catch (error) {

        logger.error(error, "Error connecting mongodb, ")
    }
}
export default connectDB