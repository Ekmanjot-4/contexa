const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const projectRoutes=require("./routes/projectRoutes");
const neo4jDriver = require("./config/neo4j");
const { generalLimiter } = require("./middleware/rateLimiter");
const helmet = require("helmet");
const app = express();
app.use(helmet());
// prepare incoming reqs, express.json() helps express understand json sent in req body 
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
    cors({
        origin: allowedOrigin
    })
);
app.use(express.json({ limit: "1mb" }));
// now reqs can reach after middleware already applied so order matters
app.use("/api/auth",generalLimiter, authRoutes);
app.use("/api/projects",generalLimiter, projectRoutes);
app.get("/", (req, res) => {
    res.json({
        message: "Contexa backend is running"
    });
});
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});
connectDB();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Contexa backend running on port ${PORT}`);
});
// setup express -> middleware -> routes -> connect db -> start server