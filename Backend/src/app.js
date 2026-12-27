import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.routes.js";
import documentRoute from "./routes/document.routes.js";



const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
    "http://localhost:5173",
    "https://yourapp.vercel.app",
    "http://localhost:3000",
];

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    secure: false,// will change in production
}));


app.use(cookieParser());

app.get("/", (req, res) => {
    res.send("Hello World there");
});



app.use("/api/v1/auth", authRoute);
app.use("/api/v1/document", documentRoute);


export default app;