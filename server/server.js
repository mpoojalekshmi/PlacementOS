
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/db.js";
import { validateEnv } from "./config/env.js";

import {
    apiLimiter
} from "./middlewares/rateLimiter.js";

import {
    notFound,
    errorHandler
} from "./middlewares/errorMiddleware.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import dsaRoutes from "./routes/dsaRoutes.js";
import aptitudeRoutes from "./routes/aptitudeRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

// Validate environment variables
try {
    validateEnv();
} catch (error) {
    console.error(
        "Configuration error:",
        error.message
    );

    process.exit(1);
}

const app = express();

const PORT = Number(
    process.env.PORT || 8080
);

const isProduction =
    process.env.NODE_ENV === "production";

// Disable Express identification header
app.disable("x-powered-by");

// Security headers
app.use(
    helmet({
        strictTransportSecurity:
            isProduction ? undefined : false
    })
);

// Allowed frontend origins
const allowedOrigins = (
    process.env.CLIENT_URL ||
    "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// CORS configuration
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow non-browser API clients
            if (!origin) {
                return callback(null, true);
            }

            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            const error = new Error(
                "Origin is not allowed"
            );

            error.code = "CORS_DENIED";

            return callback(error);
        },

        methods: [
            "GET",
            "POST",
            "PATCH",
            "PUT",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ],

        credentials: false
    })
);

// General API rate limiting
app.use("/api", apiLimiter);

// Prevent caching authenticated API responses
app.use("/api", (req, res, next) => {
    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    next();
});

// Request body limits
app.use(
    express.json({
        limit: "1mb"
    })
);

// Root endpoint
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Welcome to PlacementOS API"
    });
});

// Health check endpoint
app.get("/health", (req, res) => {
    return res.status(200).json({
        success: true,
        status: "healthy"
    });
});

// Application routes
app.use("/api/auth", authRoutes);

app.use(
    "/api/applications",
    applicationRoutes
);

app.use("/api/dsa", dsaRoutes);

app.use("/api/aptitude", aptitudeRoutes);

app.use("/api/tasks", taskRoutes);

app.use("/api/companies", companyRoutes);

app.use("/api/dashboard", dashboardRoutes);

// Unknown routes
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

// Connect MongoDB
await connectDB();

// Start server
app.listen(PORT, () => {
    console.log(
        `Server running on port ${PORT}`
    );

    console.log(
        `Environment: ${process.env.NODE_ENV || "development"}`
    );
});
