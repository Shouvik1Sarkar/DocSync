import app from "./src/app.js";

import connectDB from "./src/connect/db.js"
// import { configDotenv } from "dotenv";
import { MONGO_URI, PORT } from "./src/config/env.config.js"
import globalError from "./src/middleware/globalError.middleware.js";
import logger from "../src/utils/logger.utils.js";



const port = PORT ?? 3000

app.get('/', (req, res) => {
    res.status(200).json({ message: "Ok" })
})

app.get('/health', (req, res) => {
    res.status(200).json({ message: "Good Health." })
})


app.use(globalError)

await connectDB(MONGO_URI)

app.listen(port, () => {
    // console.log(`Example app listening on port ${port}`)
    logger.info({ port }, "Example app listening on port")
})