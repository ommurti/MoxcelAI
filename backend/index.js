
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const dns = require("dns");

// =====================================================
// LOAD ENVIRONMENT VARIABLES
// =====================================================

dotenv.config();

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// =====================================================
// CREATE EXPRESS APP
// =====================================================

const app = express();

// =====================================================
// MIDDLEWARE
// =====================================================

app.use(
    cors({
        origin: "http://localhost:3000",
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        credentials: true,
    })
);

app.use(
    express.json({
        limit: "10mb",
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "10mb",
    })
);

// =====================================================
// IMPORT ROUTERS
// =====================================================

const chatRouter = require("./router/chatRouter");
const formulaRouter = require("./router/formulaRouter");
const uploadRouter = require("./router/uploadRouter");
const manipulationRouter = require("./router/manipulationRouter");
const emailRouter = require("./router/emailRouter");

// =====================================================
// API ROUTES
// =====================================================

app.use("/api/chat", chatRouter);

app.use("/api/formula", formulaRouter);

app.use("/api/upload", uploadRouter);

app.use("/api/manipulation", manipulationRouter);

app.use("/api/email", emailRouter);

// =====================================================
// HOME ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MoxcelAI Backend is running",
        port: PORT,
    });
});

// =====================================================
// API HEALTH CHECK
// =====================================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MoxcelAI API is healthy",
        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected",
    });
});

// =====================================================
// 404 HANDLER
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use((error, req, res, next) => {
    console.error("MoxcelAI Backend Error:", error);

    res.status(error.status || 500).json({
        success: false,
        error: error.message || "Internal server error.",
    });
});

// =====================================================
// CONNECT DATABASE AND START SERVER
// =====================================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const mongoUri =
            process.env.MONGO_URI ||
            process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error(
                "MongoDB connection string is missing in .env"
            );
        }

        await mongoose.connect(mongoUri);

        console.log("====================================");
        console.log("       MOXCELAI BACKEND");
        console.log("====================================");
        console.log("MongoDB Connected Successfully!");
        console.log(`Server running on port ${PORT}`);
        console.log(`http://localhost:${PORT}`);
        console.log("------------------------------------");
        console.log("Available Routes:");
        console.log(`GET  http://localhost:${PORT}/`);
        console.log(`GET  http://localhost:${PORT}/api/health`);
        console.log(`POST http://localhost:${PORT}/api/chat`);
        console.log(`POST http://localhost:${PORT}/api/formula`);
        console.log(`POST http://localhost:${PORT}/api/upload`);
        console.log(`POST http://localhost:${PORT}/api/manipulation`);
        console.log(`POST http://localhost:${PORT}/api/email/forgot-password`);
        console.log(`POST http://localhost:${PORT}/api/email/verify-otp`);
        console.log(`POST http://localhost:${PORT}/api/email/reset-password`);
        console.log("====================================");

        app.listen(PORT, () => {
            console.log(`MoxcelAI server listening on port ${PORT}`);
        });

    } catch (error) {
        console.error("====================================");
        console.error("DATABASE CONNECTION FAILED");
        console.error(error.message);
        console.error("====================================");

        process.exit(1);
    }
};

startServer();
